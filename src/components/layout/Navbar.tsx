"use client";

import React, { useState } from "react";
import Link from "next/link";
import { usePathname } from "next/navigation";
import { signOut, useSession } from "next-auth/react";
import {
  Flame,
  LogIn,
  LogOut,
  Map,
  Menu,
  MessageSquare,
  Moon,
  ShieldCheck,
  Sparkles,
  Sun,
  User as UserIcon,
  Volume2,
  VolumeX,
  X,
} from "lucide-react";
import { useTheme } from "@/components/providers/ThemeProvider";
import { useProgress } from "@/components/providers/ProgressProvider";
import { getDictionary } from "@/lib/i18n";
import { NotificationBell } from "./NotificationBell";

export function Navbar() {
  const pathname = usePathname();
  const { data: session } = useSession();
  const { theme, toggleTheme } = useTheme();
  const { isGuest, xp, level, currentStreak, soundEnabled, toggleSound } =
    useProgress();
  const [mobileOpen, setMobileOpen] = useState(false);
  const dict = getDictionary("en");

  const isStaff =
    session?.user?.role === "ADMIN" || session?.user?.role === "EDITOR";

  const navLinks = [
    { href: "/topics", label: dict.nav.topicMap, icon: Map },
    { href: "/profile", label: dict.nav.profile, icon: UserIcon },
    { href: "/feedback", label: "Feedback", icon: MessageSquare },
    ...(isStaff ? [{ href: "/admin", label: "Admin", icon: ShieldCheck }] : []),
  ];

  return (
    <header className="sticky top-0 z-40 border-b border-slate-200/80 bg-white/90 backdrop-blur-md dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-4 sm:px-6">
        <div className="flex items-center gap-6">
          <Link
            href="/"
            className="flex items-center gap-2.5 rounded-lg text-lg font-bold tracking-tight text-slate-900 dark:text-white"
          >
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-brand-500 to-sky-500 text-white shadow-sm">
              Py
            </span>
            <span>{dict.appName}</span>
          </Link>

          <nav aria-label="Main navigation" className="hidden items-center gap-1 md:flex">
            {navLinks.map((item) => {
              const Icon = item.icon;
              const active = pathname.startsWith(item.href);
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                    active
                      ? "bg-brand-50 text-brand-700 dark:bg-brand-950/60 dark:text-brand-300"
                      : "text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 dark:hover:text-white"
                  }`}
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2 sm:gap-3">
          <div
            className="hidden items-center gap-3 rounded-full border border-slate-200 bg-slate-50 px-3 py-1 text-xs font-semibold dark:border-slate-800 dark:bg-slate-900 sm:flex"
            aria-label={`Level ${level}, ${xp} XP, ${currentStreak} day streak`}
          >
            <span className="flex items-center gap-1 text-brand-700 dark:text-brand-300">
              <Sparkles className="h-3.5 w-3.5" aria-hidden="true" />
              Lv.{level} · {xp} XP
            </span>
            <span className="h-3 w-px bg-slate-300 dark:bg-slate-700" />
            <span className="flex items-center gap-1 text-amber-700 dark:text-amber-400">
              <Flame className="h-3.5 w-3.5" aria-hidden="true" />
              {currentStreak}d
            </span>
          </div>

          <button
            type="button"
            onClick={toggleSound}
            aria-label={soundEnabled ? "Mute sound effects" : "Enable sound effects"}
            title={soundEnabled ? "Sound on" : "Sound muted"}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {soundEnabled ? (
              <Volume2 className="h-4 w-4" aria-hidden="true" />
            ) : (
              <VolumeX className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          <button
            type="button"
            onClick={toggleTheme}
            aria-label={theme === "dark" ? "Switch to light mode" : "Switch to dark mode"}
            title={theme === "dark" ? "Light mode" : "Dark mode"}
            className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-300 dark:hover:bg-slate-800"
          >
            {theme === "dark" ? (
              <Sun className="h-4 w-4" aria-hidden="true" />
            ) : (
              <Moon className="h-4 w-4" aria-hidden="true" />
            )}
          </button>

          {!isGuest && <NotificationBell />}

          {isGuest ? (
            <Link
              href="/auth/signin"
              className="hidden items-center gap-1.5 rounded-lg bg-brand-600 px-3.5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-brand-700 sm:inline-flex"
            >
              <LogIn className="h-4 w-4" aria-hidden="true" />
              {dict.nav.signIn}
            </Link>
          ) : (
            <div className="hidden items-center gap-2 sm:flex">
              <span className="max-w-[140px] truncate text-sm font-medium text-slate-700 dark:text-slate-200">
                {session?.user?.name || session?.user?.email}
              </span>
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-3 py-1.5 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
              >
                <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
                {dict.nav.signOut}
              </button>
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((o) => !o)}
            aria-expanded={mobileOpen}
            aria-label="Toggle navigation menu"
            className="rounded-lg p-2 text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800 md:hidden"
          >
            {mobileOpen ? (
              <X className="h-5 w-5" aria-hidden="true" />
            ) : (
              <Menu className="h-5 w-5" aria-hidden="true" />
            )}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="border-t border-slate-200 bg-white px-4 py-3 dark:border-slate-800 dark:bg-slate-950 md:hidden">
          <div className="mb-3 flex items-center justify-between rounded-lg bg-slate-100 px-3 py-2 text-xs font-semibold dark:bg-slate-900">
            <span className="text-brand-700 dark:text-brand-300">
              Lv.{level} · {xp} XP
            </span>
            <span className="text-amber-700 dark:text-amber-400">
              Streak: {currentStreak}d
            </span>
          </div>
          <nav aria-label="Mobile navigation" className="flex flex-col gap-1">
            {navLinks.map((item) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  onClick={() => setMobileOpen(false)}
                  className="flex items-center gap-2 rounded-lg px-3 py-2 text-sm font-medium text-slate-700 hover:bg-slate-100 dark:text-slate-200 dark:hover:bg-slate-800"
                >
                  <Icon className="h-4 w-4" aria-hidden="true" />
                  {item.label}
                </Link>
              );
            })}
            {!isGuest && <NotificationBell />}

          {isGuest ? (
              <Link
                href="/auth/signin"
                onClick={() => setMobileOpen(false)}
                className="mt-1 flex items-center justify-center gap-2 rounded-lg bg-brand-600 px-3 py-2 text-sm font-semibold text-white"
              >
                <LogIn className="h-4 w-4" aria-hidden="true" />
                {dict.nav.signIn} / {dict.nav.saveProgress}
              </Link>
            ) : (
              <button
                type="button"
                onClick={() => signOut({ callbackUrl: "/" })}
                className="mt-1 flex items-center gap-2 rounded-lg px-3 py-2 text-left text-sm font-medium text-rose-600 hover:bg-rose-50 dark:text-rose-400 dark:hover:bg-rose-950/30"
              >
                <LogOut className="h-4 w-4" aria-hidden="true" />
                {dict.nav.signOut}
              </button>
            )}
          </nav>
        </div>
      )}
    </header>
  );
}
