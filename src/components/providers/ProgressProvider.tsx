"use client";

import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useRef,
  useState,
} from "react";
import { useSession } from "next-auth/react";
import {
  CURRICULUM_TOPICS,
  TopicStatusValue,
  calculateUserLevel,
} from "@/lib/curriculum";
import {
  ExperienceLevelValue,
  GuestProgressState,
  clearGuestState,
  createInitialGuestState,
  getTodayKey,
  getUnlockedSlugsForExperience,
  loadGuestState,
  saveGuestState,
} from "@/lib/guest-storage";

export interface TopicProgressView {
  slug: string;
  title: string;
  world: string;
  worldOrder: number;
  order: number;
  isDifficult: boolean;
  status: TopicStatusValue;
  percent: number;
  currentLevel: number;
  xpEarned: number;
  timeSpentSec: number;
  attemptsCount: number;
  correctCount: number;
}

export interface BadgeView {
  id: string;
  slug: string;
  name: string;
  description: string;
  icon: string;
  earned: boolean;
  awardedAt: string | null;
}

export interface ActivityDay {
  date: string;
  xpEarned: number;
  lessons: number;
}

interface ProgressContextValue {
  isLoading: boolean;
  isGuest: boolean;
  xp: number;
  level: number;
  currentStreak: number;
  longestStreak: number;
  overallPercent: number;
  completedTopicsCount: number;
  totalTopicsCount: number;
  accuracy: number;
  totalTimeSec: number;
  onboardingCompleted: boolean;
  experienceLevel: ExperienceLevelValue | null;
  topicProgress: TopicProgressView[];
  weakTopics: { slug: string; title: string; accuracy: number }[];
  badges: BadgeView[];
  activityHeatmap: ActivityDay[];
  soundEnabled: boolean;
  toggleSound: () => void;
  refreshProgress: () => Promise<void>;
  completeOnboarding: (exp: ExperienceLevelValue) => Promise<void>;
  recordTopicCheckpoint: (params: {
    topicSlug: string;
    percent: number;
    currentLevel: number;
    xpDelta: number;
    completed?: boolean;
    mastered?: boolean;
    passedAttempt?: boolean;
    timeSpentDeltaSec?: number;
  }) => Promise<void>;
}

const ProgressContext = createContext<ProgressContextValue | null>(null);

const DEFAULT_GUEST_BADGES: BadgeView[] = [
  {
    id: "first-steps",
    slug: "first-steps",
    name: "First Steps",
    description: "Completed your very first Python topic.",
    icon: "footprints",
    earned: false,
    awardedAt: null,
  },
  {
    id: "loop-master",
    slug: "loop-master",
    name: "Loop Master",
    description: "Completed Loops (for, while) with confidence.",
    icon: "repeat",
    earned: false,
    awardedAt: null,
  },
  {
    id: "bug-squasher",
    slug: "bug-squasher",
    name: "Bug Squasher",
    description: "Passed 5 challenges without giving up.",
    icon: "bug",
    earned: false,
    awardedAt: null,
  },
  {
    id: "seven-day-streak",
    slug: "seven-day-streak",
    name: "7-Day Streak",
    description: "Practiced Python for 7 days in a row.",
    icon: "flame",
    earned: false,
    awardedAt: null,
  },
  {
    id: "basics-champion",
    slug: "basics-champion",
    name: "Basics Champion",
    description: "Completed every topic in the Basics world.",
    icon: "trophy",
    earned: false,
    awardedAt: null,
  },
  {
    id: "video-scholar",
    slug: "video-scholar",
    name: "Visual Scholar",
    description: "Watched 3 AI explainer videos on difficult topics.",
    icon: "video",
    earned: false,
    awardedAt: null,
  },
];

export function ProgressProvider({ children }: { children: React.ReactNode }) {
  const { data: session, status: authStatus } = useSession();
  const [guestState, setGuestState] = useState<GuestProgressState>(
    createInitialGuestState
  );
  const [serverSummary, setServerSummary] = useState<{
    xp: number;
    level: number;
    currentStreak: number;
    longestStreak: number;
    overallPercent: number;
    completedTopicsCount: number;
    totalTopicsCount: number;
    accuracy: number;
    totalTimeSec: number;
    onboardingCompleted: boolean;
    experienceLevel: ExperienceLevelValue | null;
    topicProgress: TopicProgressView[];
    weakTopics: { slug: string; title: string; accuracy: number }[];
    badges: BadgeView[];
    activityHeatmap: ActivityDay[];
    soundEnabled: boolean;
  } | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const mergedForUserRef = useRef<string | null>(null);

  const isGuest = authStatus !== "authenticated" || !session?.user?.id;

  const fetchServerProgress = useCallback(async () => {
    try {
      const res = await fetch("/api/progress", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setServerSummary({
        xp: data.user.xp,
        level: data.user.level,
        currentStreak: data.user.currentStreak,
        longestStreak: data.user.longestStreak,
        overallPercent: data.overallPercent,
        completedTopicsCount: data.completedTopicsCount,
        totalTopicsCount: data.totalTopicsCount,
        accuracy: data.accuracy,
        totalTimeSec: data.totalTimeSec,
        onboardingCompleted: data.user.onboardingCompleted,
        experienceLevel: data.user.experienceLevel ?? null,
        topicProgress: data.topicProgress,
        weakTopics: data.weakTopics ?? [],
        badges: data.badges ?? [],
        activityHeatmap: data.activityHeatmap ?? [],
        soundEnabled: data.user.soundEnabled ?? true,
      });
    } catch (err) {
      console.error("Failed to fetch progress:", err);
    }
  }, []);

  useEffect(() => {
    const local = loadGuestState();
    setGuestState(local);

    if (authStatus === "loading") return;

    if (authStatus === "authenticated" && session?.user?.id) {
      const runSync = async () => {
        setIsLoading(true);
        const hasGuestData =
          local.xp > 0 ||
          local.onboardingCompleted ||
          Object.values(local.topics).some(
            (t) => t.status !== "LOCKED" && t.percent > 0
          );

        if (hasGuestData && mergedForUserRef.current !== session.user.id) {
          mergedForUserRef.current = session.user.id;
          try {
            const mergeRes = await fetch("/api/progress/merge", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify({
                xp: local.xp,
                onboardingCompleted: local.onboardingCompleted,
                experienceLevel: local.experienceLevel,
                topics: local.topics,
                activityDates: local.activityDates,
              }),
            });
            if (mergeRes.ok) {
              clearGuestState();
              setGuestState(createInitialGuestState());
            }
          } catch (err) {
            console.error("Guest merge failed:", err);
          }
        }

        await fetchServerProgress();
        setIsLoading(false);
      };
      void runSync();
    } else {
      setServerSummary(null);
      setIsLoading(false);
    }
  }, [authStatus, session?.user?.id, fetchServerProgress]);

  const completeOnboarding = useCallback(
    async (exp: ExperienceLevelValue) => {
      if (isGuest) {
        const unlocked = new Set(getUnlockedSlugsForExperience(exp));
        setGuestState((prev) => {
          const nextTopics = { ...prev.topics };
          for (const slug of unlocked) {
            const existing = nextTopics[slug];
            if (!existing || existing.status === "LOCKED") {
              nextTopics[slug] = {
                status: "UNLOCKED",
                percent: existing?.percent ?? 0,
                currentLevel: existing?.currentLevel ?? 1,
                xpEarned: existing?.xpEarned ?? 0,
                timeSpentSec: existing?.timeSpentSec ?? 0,
                attemptsCount: existing?.attemptsCount ?? 0,
                correctCount: existing?.correctCount ?? 0,
                lastAccessedAt: new Date().toISOString(),
              };
            }
          }
          const updated: GuestProgressState = {
            ...prev,
            onboardingCompleted: true,
            experienceLevel: exp,
            topics: nextTopics,
          };
          saveGuestState(updated);
          return updated;
        });
        return;
      }

      await fetch("/api/onboarding", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ experienceLevel: exp }),
      });
      await fetchServerProgress();
    },
    [isGuest, fetchServerProgress]
  );

  const recordTopicCheckpoint = useCallback(
    async ({
      topicSlug,
      percent,
      currentLevel,
      xpDelta,
      completed = false,
      mastered = false,
      passedAttempt,
      timeSpentDeltaSec = 30,
    }: {
      topicSlug: string;
      percent: number;
      currentLevel: number;
      xpDelta: number;
      completed?: boolean;
      mastered?: boolean;
      passedAttempt?: boolean;
      timeSpentDeltaSec?: number;
    }) => {
      const nextStatus: TopicStatusValue = mastered
        ? "MASTERED"
        : completed || percent >= 100
          ? "COMPLETED"
          : "IN_PROGRESS";

      if (isGuest) {
        setGuestState((prev) => {
          const prevTopic = prev.topics[topicSlug];
          const nextTopics = { ...prev.topics };
          nextTopics[topicSlug] = {
            status:
              prevTopic?.status === "MASTERED"
                ? "MASTERED"
                : prevTopic?.status === "COMPLETED" && nextStatus !== "MASTERED"
                  ? "COMPLETED"
                  : nextStatus,
            percent: Math.max(prevTopic?.percent ?? 0, completed ? 100 : percent),
            currentLevel: Math.max(prevTopic?.currentLevel ?? 1, currentLevel),
            xpEarned: (prevTopic?.xpEarned ?? 0) + xpDelta,
            timeSpentSec: (prevTopic?.timeSpentSec ?? 0) + timeSpentDeltaSec,
            attemptsCount:
              (prevTopic?.attemptsCount ?? 0) +
              (passedAttempt !== undefined ? 1 : 0),
            correctCount:
              (prevTopic?.correctCount ?? 0) + (passedAttempt === true ? 1 : 0),
            lastAccessedAt: new Date().toISOString(),
          };

          if (nextStatus === "COMPLETED" || nextStatus === "MASTERED") {
            const idx = CURRICULUM_TOPICS.findIndex((t) => t.slug === topicSlug);
            const nextTopicDef =
              idx >= 0 ? CURRICULUM_TOPICS[idx + 1] : undefined;
            if (
              nextTopicDef &&
              (!nextTopics[nextTopicDef.slug] ||
                nextTopics[nextTopicDef.slug].status === "LOCKED")
            ) {
              nextTopics[nextTopicDef.slug] = {
                status: "UNLOCKED",
                percent: 0,
                currentLevel: 1,
                xpEarned: 0,
                timeSpentSec: 0,
                attemptsCount: 0,
                correctCount: 0,
                lastAccessedAt: new Date().toISOString(),
              };
            }
          }

          const todayKey = getTodayKey();
          const prevDay = prev.activityDates[todayKey] ?? {
            xpEarned: 0,
            lessons: 0,
          };
          const updated: GuestProgressState = {
            ...prev,
            xp: prev.xp + xpDelta,
            topics: nextTopics,
            activityDates: {
              ...prev.activityDates,
              [todayKey]: {
                xpEarned: prevDay.xpEarned + xpDelta,
                lessons: prevDay.lessons + (completed ? 1 : 0),
              },
            },
          };
          saveGuestState(updated);
          return updated;
        });
        return;
      }

      await fetch("/api/progress", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          topicSlug,
          status: nextStatus,
          percent: completed ? 100 : percent,
          currentLevel,
          xpDelta,
          timeSpentDeltaSec,
          passedAttempt,
        }),
      });
      await fetchServerProgress();
    },
    [isGuest, fetchServerProgress]
  );

  const toggleSound = useCallback(() => {
    setGuestState((prev) => {
      const updated = { ...prev, soundEnabled: !prev.soundEnabled };
      saveGuestState(updated);
      return updated;
    });
  }, []);

  const guestComputed = useMemo(() => {
    const topicProgress: TopicProgressView[] = CURRICULUM_TOPICS.map(
      (t, idx) => {
        const g = guestState.topics[t.slug];
        return {
          slug: t.slug,
          title: t.title,
          world: t.world,
          worldOrder: t.worldOrder,
          order: t.order,
          isDifficult: t.isDifficult,
          status: g?.status ?? (idx === 0 ? "UNLOCKED" : "LOCKED"),
          percent: g?.percent ?? 0,
          currentLevel: g?.currentLevel ?? 1,
          xpEarned: g?.xpEarned ?? 0,
          timeSpentSec: g?.timeSpentSec ?? 0,
          attemptsCount: g?.attemptsCount ?? 0,
          correctCount: g?.correctCount ?? 0,
        };
      }
    );

    const completedTopicsCount = topicProgress.filter(
      (t) => t.status === "COMPLETED" || t.status === "MASTERED"
    ).length;
    const totalTopicsCount = CURRICULUM_TOPICS.length;
    const totalAttempts = topicProgress.reduce((s, t) => s + t.attemptsCount, 0);
    const totalCorrect = topicProgress.reduce((s, t) => s + t.correctCount, 0);
    const totalTimeSec = topicProgress.reduce((s, t) => s + t.timeSpentSec, 0);

    const weakTopics = topicProgress
      .filter(
        (t) => t.attemptsCount >= 2 && t.correctCount / t.attemptsCount < 0.7
      )
      .map((t) => ({
        slug: t.slug,
        title: t.title,
        accuracy: Math.round((t.correctCount / t.attemptsCount) * 100),
      }));

    const activityHeatmap: ActivityDay[] = Object.entries(
      guestState.activityDates
    ).map(([date, val]) => ({
      date,
      xpEarned: val.xpEarned,
      lessons: val.lessons,
    }));

    const completedSlugs = new Set(
      topicProgress
        .filter((t) => t.status === "COMPLETED" || t.status === "MASTERED")
        .map((t) => t.slug)
    );

    const badges = DEFAULT_GUEST_BADGES.map((b) => {
      let earned = false;
      if (b.slug === "first-steps" && completedTopicsCount >= 1) earned = true;
      if (b.slug === "loop-master" && completedSlugs.has("loops-for-while"))
        earned = true;
      if (b.slug === "bug-squasher" && totalCorrect >= 5) earned = true;
      return { ...b, earned };
    });

    return {
      xp: guestState.xp,
      level: calculateUserLevel(guestState.xp),
      currentStreak: activityHeatmap.length > 0 ? 1 : 0,
      longestStreak: activityHeatmap.length > 0 ? 1 : 0,
      overallPercent: Math.round(
        (completedTopicsCount / Math.max(1, totalTopicsCount)) * 100
      ),
      completedTopicsCount,
      totalTopicsCount,
      accuracy:
        totalAttempts > 0
          ? Math.round((totalCorrect / totalAttempts) * 100)
          : 100,
      totalTimeSec,
      onboardingCompleted: guestState.onboardingCompleted,
      experienceLevel: guestState.experienceLevel,
      topicProgress,
      weakTopics,
      badges,
      activityHeatmap,
      soundEnabled: guestState.soundEnabled,
    };
  }, [guestState]);

  const activeData = !isGuest && serverSummary ? serverSummary : guestComputed;

  const value: ProgressContextValue = {
    isLoading,
    isGuest,
    ...activeData,
    toggleSound,
    refreshProgress: fetchServerProgress,
    completeOnboarding,
    recordTopicCheckpoint,
  };

  return (
    <ProgressContext.Provider value={value}>
      {children}
    </ProgressContext.Provider>
  );
}

export function useProgress() {
  const ctx = useContext(ProgressContext);
  if (!ctx) {
    throw new Error("useProgress must be used within a ProgressProvider");
  }
  return ctx;
}
