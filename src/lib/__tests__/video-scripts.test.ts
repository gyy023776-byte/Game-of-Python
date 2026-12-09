import { describe, expect, it } from "vitest";
import { CURRICULUM_TOPICS } from "@/lib/curriculum";
import {
  DIFFICULT_VIDEO_SCRIPTS,
  formatVideoTranscript,
  getVideoScriptBySlug,
} from "@/lib/video-scripts";

describe("Phase 4 AI explainer video scripts", () => {
  it("covers all 9 difficult topics and excludes easy topics", () => {
    const difficultSlugs = CURRICULUM_TOPICS.filter((t) => t.isDifficult).map(
      (t) => t.slug
    );
    expect(DIFFICULT_VIDEO_SCRIPTS).toHaveLength(9);

    for (const slug of difficultSlugs) {
      const script = getVideoScriptBySlug(slug);
      expect(script).toBeDefined();
      expect(script!.durationSec).toBeGreaterThanOrEqual(120);
      expect(script!.durationSec).toBeLessThanOrEqual(240);
      expect(script!.sections.map((s) => s.stage)).toEqual([
        "Hook",
        "Analogy",
        "Code Example",
        "Common Mistake",
        "Recap",
      ]);
      expect(formatVideoTranscript(script!)).toContain("Hook:");
    }

    expect(getVideoScriptBySlug("hello-world-print")).toBeUndefined();
    expect(getVideoScriptBySlug("variables")).toBeUndefined();
  });
});
