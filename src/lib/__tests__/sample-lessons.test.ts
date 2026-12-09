import { describe, expect, it } from "vitest";
import { CORE_LESSONS, SAMPLE_LESSONS } from "@/lib/sample-lessons";

describe("Phase 2+ expanded sample lessons", () => {
  it("keeps the 5 core 4-level topics and expands to 16 topics across all 7 worlds", () => {
    expect(CORE_LESSONS).toHaveLength(5);
    expect(SAMPLE_LESSONS.length).toBeGreaterThanOrEqual(16);

    const adventureThemes = new Set(
      SAMPLE_LESSONS.flatMap((l) =>
        l.levels.map((lvl) => lvl.config.adventureTheme).filter(Boolean)
      )
    );
    expect(adventureThemes).toEqual(
      new Set(["robot-treasure", "shop-cart", "pet-builder"])
    );

    for (const lesson of SAMPLE_LESSONS) {
      const wordCount = lesson.explanation.trim().split(/\s+/).length;
      expect(wordCount).toBeLessThanOrEqual(150);
      expect(lesson.levels.length).toBeGreaterThanOrEqual(3);

      for (const level of lesson.levels) {
        expect(level.hints).toHaveLength(3);
        expect(level.xpReward).toBeGreaterThan(0);
      }
    }
  });
});
