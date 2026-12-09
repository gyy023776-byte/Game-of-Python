import { beforeEach, describe, expect, it } from "vitest";
import { checkRateLimit, resetRateLimitStore } from "@/lib/rate-limit";
import {
  sanitizeEmbedUrl,
  sanitizePlainText,
  sanitizeScreenshotUrl,
} from "@/lib/sanitize";
import { isStaffRole } from "@/lib/admin-auth";
import { createFeedbackSchema } from "@/lib/validations/feedback";

describe("Phase 3 security, sanitization & feedback validation", () => {
  beforeEach(() => {
    resetRateLimitStore();
  });

  it("enforces sliding window rate limits cleanly", () => {
    for (let i = 0; i < 5; i++) {
      expect(checkRateLimit("user:1", 5, 60_000).allowed).toBe(true);
    }
    const blocked = checkRateLimit("user:1", 5, 60_000);
    expect(blocked.allowed).toBe(false);
    expect(blocked.remaining).toBe(0);
  });

  it("sanitizes plain text, screenshot URLs, and HTTPS video embeds", () => {
    expect(sanitizePlainText("<script>alert(1)</script>")).not.toContain("<");
    expect(
      sanitizeScreenshotUrl("data:image/png;base64,iVBORw0KGgo=")
    ).toContain("data:image/png;base64");
    expect(sanitizeScreenshotUrl("javascript:alert(1)")).toBeNull();
    expect(sanitizeEmbedUrl("https://www.youtube.com/embed/abc")).toBe(
      "https://www.youtube.com/embed/abc"
    );
    expect(sanitizeEmbedUrl("http://insecure.example.com/v")).toBeNull();
  });

  it("checks ADMIN and EDITOR staff roles accurately", () => {
    expect(isStaffRole("ADMIN")).toBe(true);
    expect(isStaffRole("EDITOR")).toBe(true);
    expect(isStaffRole("STUDENT")).toBe(false);
    expect(isStaffRole(null)).toBe(false);
  });

  it("validates feedback submissions with Zod", () => {
    const valid = createFeedbackSchema.safeParse({
      type: "BUG",
      message: "Level 2 button did not respond on mobile.",
      topicSlug: "variables",
      levelNumber: 2,
    });
    expect(valid.success).toBe(true);

    const tooShort = createFeedbackSchema.safeParse({
      type: "BUG",
      message: "hi",
    });
    expect(tooShort.success).toBe(false);
  });
});
