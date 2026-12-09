import { describe, expect, it } from "vitest";
import {
  CURRICULUM_TOPICS,
  WORLDS,
  calculateUserLevel,
  xpProgressInCurrentLevel,
} from "@/lib/curriculum";
import { getUnlockedSlugsForExperience } from "@/lib/guest-storage";
import { progressUpdateSchema } from "@/lib/validations/progress";

describe("curriculum & progression helpers", () => {
  it("contains all 7 worlds and 35 topics with 9 difficult topics", () => {
    expect(WORLDS).toHaveLength(7);
    expect(CURRICULUM_TOPICS).toHaveLength(35);

    const difficultSlugs = CURRICULUM_TOPICS.filter((t) => t.isDifficult).map(
      (t) => t.slug
    );
    expect(difficultSlugs).toEqual([
      "list-comprehensions",
      "lambda",
      "recursion",
      "inheritance",
      "polymorphism",
      "encapsulation",
      "decorators",
      "generators",
      "iterators",
    ]);
  });

  it("computes user level and XP progress accurately", () => {
    expect(calculateUserLevel(0)).toBe(1);
    expect(calculateUserLevel(99)).toBe(1);
    expect(calculateUserLevel(100)).toBe(2);
    expect(xpProgressInCurrentLevel(245)).toEqual({
      level: 3,
      currentIntoLevel: 45,
      neededForNext: 100,
      percent: 45,
    });
  });

  it("unlocks appropriate starting topics for onboarding experience levels", () => {
    expect(getUnlockedSlugsForExperience("NONE")).toEqual([
      "hello-world-print",
    ]);
    expect(getUnlockedSlugsForExperience("SOME")).toContain("if-elif-else");
    expect(getUnlockedSlugsForExperience("EXPERIENCED")).toContain(
      "list-comprehensions"
    );
  });

  it("validates progress updates with Zod", () => {
    const ok = progressUpdateSchema.safeParse({
      topicSlug: "variables",
      percent: 50,
      currentLevel: 2,
      xpDelta: 15,
    });
    expect(ok.success).toBe(true);

    const bad = progressUpdateSchema.safeParse({
      topicSlug: "",
      percent: 150,
    });
    expect(bad.success).toBe(false);
  });
});
