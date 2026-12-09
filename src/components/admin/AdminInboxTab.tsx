"use client";

import React, { useCallback, useEffect, useState } from "react";
import { Filter, Search, Send } from "lucide-react";
import { CURRICULUM_TOPICS } from "@/lib/curriculum";

interface AdminFeedbackItem {
  id: string;
  type: string;
  status: "OPEN" | "IN_REVIEW" | "RESOLVED";
  priority: "LOW" | "MEDIUM" | "HIGH" | "CRITICAL";
  message: string;
  screenshotUrl: string | null;
  userCode: string | null;
  browserInfo: string | null;
  internalNotes: string | null;
  levelNumber: number | null;
  guestEmail: string | null;
  createdAt: string;
  user: { id: string; name: string | null; email: string | null } | null;
  topic: { id: string; slug: string; title: string } | null;
  replies: {
    id: string;
    message: string;
    createdAt: string;
    author: { name: string | null; role: string };
  }[];
}

export function AdminInboxTab() {
  const [items, setItems] = useState<AdminFeedbackItem[]>([]);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  const [statusFilter, setStatusFilter] = useState("ALL");
  const [typeFilter, setTypeFilter] = useState("ALL");
  const [topicFilter, setTopicFilter] = useState("ALL");
  const [fromDate, setFromDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");

  const [editStatus, setEditStatus] = useState<AdminFeedbackItem["status"]>("OPEN");
  const [editPriority, setEditPriority] =
    useState<AdminFeedbackItem["priority"]>("MEDIUM");
  const [internalNotes, setInternalNotes] = useState("");
  const [replyMessage, setReplyMessage] = useState("");
  const [saving, setSaving] = useState(false);

  const loadInbox = useCallback(async () => {
    setLoading(true);
    try {
      const params = new URLSearchParams();
      if (statusFilter !== "ALL") params.set("status", statusFilter);
      if (typeFilter !== "ALL") params.set("type", typeFilter);
      if (topicFilter !== "ALL") params.set("topic", topicFilter);
      if (fromDate) params.set("from", fromDate);
      if (searchQuery.trim()) params.set("q", searchQuery.trim());

      const res = await fetch(`/api/admin/feedback?${params.toString()}`, {
        cache: "no-store",
      });
      if (res.ok) {
        const data = await res.json();
        const list = (data.feedbacks ?? []) as AdminFeedbackItem[];
        setItems(list);
        if (list.length > 0 && !list.some((i) => i.id === selectedId)) {
          setSelectedId(list[0].id);
        }
      }
    } finally {
      setLoading(false);
    }
  }, [statusFilter, typeFilter, topicFilter, fromDate, searchQuery, selectedId]);

  useEffect(() => {
    void loadInbox();
  }, [loadInbox]);

  const selected = items.find((i) => i.id === selectedId) ?? null;

  useEffect(() => {
    if (!selected) return;
    setEditStatus(selected.status);
    setEditPriority(selected.priority);
    setInternalNotes(selected.internalNotes ?? "");
    setReplyMessage("");
  }, [selected]);

  const handleSaveTicket = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selected) return;
    setSaving(true);
    try {
      const res = await fetch(`/api/admin/feedback/${selected.id}`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          status: editStatus,
          priority: editPriority,
          internalNotes,
          replyMessage: replyMessage.trim() || undefined,
        }),
      });
      if (res.ok) {
        const data = await res.json();
        setItems((prev) =>
          prev.map((item) => (item.id === selected.id ? data.feedback : item))
        );
        setReplyMessage("");
      }
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="space-y-4">
      {/* Filters */}
      <div className="grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
        <div className="relative">
          <Search
            className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400"
            aria-hidden="true"
          />
          <input
            type="search"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search messages or users..."
            aria-label="Search feedback"
            className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </div>

        <select
          aria-label="Filter by status"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Statuses</option>
          <option value="OPEN">Open</option>
          <option value="IN_REVIEW">In Review</option>
          <option value="RESOLVED">Resolved</option>
        </select>

        <select
          aria-label="Filter by type"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Types</option>
          <option value="BUG">Bug</option>
          <option value="CONFUSING_EXPLANATION">Confusing explanation</option>
          <option value="SUGGESTION">Suggestion</option>
          <option value="WRONG_ANSWER">Wrong answer</option>
          <option value="OTHER">Other</option>
        </select>

        <select
          aria-label="Filter by topic"
          value={topicFilter}
          onChange={(e) => setTopicFilter(e.target.value)}
          className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
        >
          <option value="ALL">All Topics</option>
          {CURRICULUM_TOPICS.map((t) => (
            <option key={t.slug} value={t.slug}>
              {t.title}
            </option>
          ))}
        </select>

        <div className="flex items-center gap-2">
          <Filter className="h-4 w-4 shrink-0 text-slate-400" aria-hidden="true" />
          <input
            type="date"
            aria-label="Filter from date"
            value={fromDate}
            onChange={(e) => setFromDate(e.target.value)}
            className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs dark:border-slate-700 dark:bg-slate-950"
          />
        </div>
      </div>

      {/* Split Pane Inbox */}
      <div className="grid gap-5 lg:grid-cols-12">
        <div className="space-y-2 lg:col-span-5">
          {loading ? (
            <div className="h-48 animate-pulse rounded-2xl bg-slate-200 dark:bg-slate-800" />
          ) : items.length === 0 ? (
            <div className="rounded-2xl border border-slate-200 bg-white p-6 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              No feedback matches these filters.
            </div>
          ) : (
            items.map((item) => (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`w-full rounded-2xl border p-4 text-left transition ${
                  item.id === selectedId
                    ? "border-brand-500 bg-brand-50/50 dark:bg-brand-950/30"
                    : "border-slate-200 bg-white hover:border-slate-300 dark:border-slate-800 dark:bg-slate-900"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="font-mono text-[11px] font-bold text-brand-700 dark:text-brand-300">
                    {item.type}
                  </span>
                  <span className="rounded-full bg-slate-100 px-2 py-0.5 text-[11px] font-semibold dark:bg-slate-800">
                    {item.status} · {item.priority}
                  </span>
                </div>
                <p className="mt-1.5 line-clamp-2 text-sm font-medium text-slate-900 dark:text-white">
                  {item.message}
                </p>
                <p className="mt-1 text-[11px] text-slate-500">
                  {item.user?.email ?? item.guestEmail ?? "Guest"} ·{" "}
                  {item.topic?.title ?? "General"}
                </p>
              </button>
            ))
          )}
        </div>

        <div className="lg:col-span-7">
          {selected ? (
            <form
              onSubmit={handleSaveTicket}
              className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 pb-3 dark:border-slate-800">
                <div>
                  <p className="text-xs font-bold uppercase text-brand-600 dark:text-brand-400">
                    {selected.type} · {selected.topic?.title ?? "General"}
                    {selected.levelNumber ? ` (Lv.${selected.levelNumber})` : ""}
                  </p>
                  <p className="text-xs text-slate-500">
                    From: {selected.user?.name || selected.user?.email || selected.guestEmail || "Guest"}
                  </p>
                </div>
                <span className="text-xs text-slate-400">
                  {new Date(selected.createdAt).toLocaleString()}
                </span>
              </div>

              <p className="text-sm text-slate-800 dark:text-slate-100">
                {selected.message}
              </p>

              {selected.userCode && (
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Student Code Context:
                  </p>
                  <pre className="mt-1 max-h-40 overflow-auto rounded-xl bg-slate-950 p-3 font-mono text-xs text-emerald-300">
                    {selected.userCode}
                  </pre>
                </div>
              )}

              {selected.screenshotUrl && (
                <div>
                  <p className="text-xs font-semibold text-slate-500">
                    Attached Screenshot:
                  </p>
                  {/* eslint-disable-next-line @next/next/no-img-element */}
                  <img
                    src={selected.screenshotUrl}
                    alt="Student feedback screenshot"
                    className="mt-1 max-h-56 rounded-xl border border-slate-200 object-contain dark:border-slate-700"
                  />
                </div>
              )}

              {selected.browserInfo && (
                <p className="text-[11px] text-slate-500">
                  Browser: {selected.browserInfo}
                </p>
              )}

              <div className="grid gap-3 sm:grid-cols-2">
                <div>
                  <label className="block text-xs font-semibold">Status</label>
                  <select
                    value={editStatus}
                    onChange={(e) =>
                      setEditStatus(e.target.value as AdminFeedbackItem["status"])
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="OPEN">Open</option>
                    <option value="IN_REVIEW">In Review</option>
                    <option value="RESOLVED">Resolved</option>
                  </select>
                </div>

                <div>
                  <label className="block text-xs font-semibold">Priority</label>
                  <select
                    value={editPriority}
                    onChange={(e) =>
                      setEditPriority(e.target.value as AdminFeedbackItem["priority"])
                    }
                    className="mt-1 w-full rounded-xl border border-slate-300 bg-white px-3 py-2 text-sm dark:border-slate-700 dark:bg-slate-950"
                  >
                    <option value="LOW">Low</option>
                    <option value="MEDIUM">Medium</option>
                    <option value="HIGH">High</option>
                    <option value="CRITICAL">Critical</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold">
                  Internal Notes (staff only)
                </label>
                <textarea
                  rows={2}
                  value={internalNotes}
                  onChange={(e) => setInternalNotes(e.target.value)}
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              {selected.replies.length > 0 && (
                <div className="space-y-2 border-t border-slate-100 pt-3 dark:border-slate-800">
                  <p className="text-xs font-semibold text-slate-500">
                    Previous Replies:
                  </p>
                  {selected.replies.map((r) => (
                    <div
                      key={r.id}
                      className="rounded-xl bg-slate-100 p-2.5 text-xs dark:bg-slate-800"
                    >
                      <span className="font-bold">
                        {r.author.name || r.author.role}:{" "}
                      </span>
                      {r.message}
                    </div>
                  ))}
                </div>
              )}

              <div>
                <label className="block text-xs font-semibold">
                  Reply to Student (notifies student automatically)
                </label>
                <textarea
                  rows={2}
                  value={replyMessage}
                  onChange={(e) => setReplyMessage(e.target.value)}
                  placeholder="Write a helpful response..."
                  className="mt-1 w-full rounded-xl border border-slate-300 bg-white p-2.5 text-sm dark:border-slate-700 dark:bg-slate-950"
                />
              </div>

              <button
                type="submit"
                disabled={saving}
                className="inline-flex items-center gap-1.5 rounded-xl bg-brand-600 px-4 py-2 text-sm font-semibold text-white hover:bg-brand-700 disabled:opacity-60"
              >
                <Send className="h-4 w-4" aria-hidden="true" />
                {saving ? "Saving..." : "Save Ticket & Send Reply"}
              </button>
            </form>
          ) : (
            <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500 dark:border-slate-800 dark:bg-slate-900">
              Select a feedback item on the left to inspect and respond.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
