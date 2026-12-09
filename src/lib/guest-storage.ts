import { CURRICULUM_TOPICS, TopicStatusValue } from "@/lib/curriculum";

export const GUEST_STORAGE_KEY = "gop_guest_progress_v1";

export type ExperienceLevelValue = "NONE" | "SOME" | "EXPERIENCED";

export interface GuestTopicProgress {
  status: TopicStatusValue;
  percent: number;
  currentLevel: number;
  xpEarned: number;
  timeSpentSec: number;
  attemptsCount: number;
  correctCount: number;
  lastAccessedAt: string;
}

export interface GuestProgressState {
  xp: number;
  soundEnabled: boolean;
  onboardingCompleted: boolean;
  experienceLevel: ExperienceLevelValue | null;
  topics: Record<string, GuestTopicProgress>;
  activityDates: Record<string, { xpEarned: number; lessons: number }>;
}

export function createInitialGuestState(): GuestProgressState {
  const firstSlug = CURRICULUM_TOPICS[0]?.slug ?? "hello-world-print";
  return {
    xp: 0,
    soundEnabled: true,
    onboardingCompleted: false,
    experienceLevel: null,
    topics: {
      [firstSlug]: {
        status: "UNLOCKED",
        percent: 0,
        currentLevel: 1,
        xpEarned: 0,
        timeSpentSec: 0,
        attemptsCount: 0,
        correctCount: 0,
        lastAccessedAt: new Date().toISOString(),
      },
    },
    activityDates: {},
  };
}

export function loadGuestState(): GuestProgressState {
  if (typeof window === "undefined") return createInitialGuestState();
  try {
    const raw = window.localStorage.getItem(GUEST_STORAGE_KEY);
    if (!raw) return createInitialGuestState();
    const parsed = JSON.parse(raw) as Partial<GuestProgressState>;
    const base = createInitialGuestState();
    return {
      xp: typeof parsed.xp === "number" ? parsed.xp : 0,
      soundEnabled:
        typeof parsed.soundEnabled === "boolean" ? parsed.soundEnabled : true,
      onboardingCompleted: Boolean(parsed.onboardingCompleted),
      experienceLevel: parsed.experienceLevel ?? null,
      topics: { ...base.topics, ...(parsed.topics ?? {}) },
      activityDates: parsed.activityDates ?? {},
    };
  } catch {
    return createInitialGuestState();
  }
}

export function saveGuestState(state: GuestProgressState): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(GUEST_STORAGE_KEY, JSON.stringify(state));
  } catch {
    // Ignore storage quota errors cleanly
  }
}

export function clearGuestState(): void {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.removeItem(GUEST_STORAGE_KEY);
  } catch {
    // Ignore
  }
}

export function getUnlockedSlugsForExperience(
  experienceLevel: ExperienceLevelValue
): string[] {
  if (experienceLevel === "NONE") {
    return ["hello-world-print"];
  }
  if (experienceLevel === "SOME") {
    return CURRICULUM_TOPICS.filter(
      (t) => t.worldOrder === 1 || t.slug === "if-elif-else"
    ).map((t) => t.slug);
  }
  // EXPERIENCED
  return CURRICULUM_TOPICS.filter((t) => t.worldOrder <= 3).map((t) => t.slug);
}

export function getTodayKey(): string {
  return new Date().toISOString().slice(0, 10);
}
