const RESUME_KEY = "gop_lesson_resume_v1";
const LAST_TOPIC_KEY = "gop_last_topic_v1";

export interface SavedTopicSession {
  activeLevelNumber: number;
  passedLevels: number[];
  hintsByLevel: Record<number, number>;
  draftCodeByLevel: Record<number, string>;
  draftBlanksByLevel: Record<number, string[]>;
  draftOrderByLevel: Record<number, number[]>;
  updatedAt: string;
}

type ResumeStore = Record<string, SavedTopicSession>;

function readStore(): ResumeStore {
  if (typeof window === "undefined") return {};
  try {
    const raw = window.localStorage.getItem(RESUME_KEY);
    if (!raw) return {};
    return JSON.parse(raw) as ResumeStore;
  } catch {
    return {};
  }
}

function writeStore(store: ResumeStore) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(RESUME_KEY, JSON.stringify(store));
  } catch {
    // Ignore quota errors
  }
}

export function loadTopicSession(topicSlug: string): SavedTopicSession | null {
  const store = readStore();
  return store[topicSlug] ?? null;
}

export function saveTopicSession(
  topicSlug: string,
  updater: (prev: SavedTopicSession) => SavedTopicSession
) {
  const store = readStore();
  const prev: SavedTopicSession = store[topicSlug] ?? {
    activeLevelNumber: 1,
    passedLevels: [],
    hintsByLevel: {},
    draftCodeByLevel: {},
    draftBlanksByLevel: {},
    draftOrderByLevel: {},
    updatedAt: new Date().toISOString(),
  };
  store[topicSlug] = {
    ...updater(prev),
    updatedAt: new Date().toISOString(),
  };
  writeStore(store);
}

export function setLastVisitedTopic(topicSlug: string) {
  if (typeof window === "undefined") return;
  try {
    window.localStorage.setItem(LAST_TOPIC_KEY, topicSlug);
  } catch {
    // Ignore
  }
}

export function getLastVisitedTopic(): string | null {
  if (typeof window === "undefined") return null;
  try {
    return window.localStorage.getItem(LAST_TOPIC_KEY);
  } catch {
    return null;
  }
}
