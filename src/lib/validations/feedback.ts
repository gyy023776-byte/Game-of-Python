import { z } from "zod";

export const feedbackTypeSchema = z.enum([
  "BUG",
  "CONFUSING_EXPLANATION",
  "SUGGESTION",
  "WRONG_ANSWER",
  "OTHER",
]);

export const feedbackStatusSchema = z.enum(["OPEN", "IN_REVIEW", "RESOLVED"]);

export const feedbackPrioritySchema = z.enum([
  "LOW",
  "MEDIUM",
  "HIGH",
  "CRITICAL",
]);

export const createFeedbackSchema = z.object({
  type: feedbackTypeSchema,
  message: z
    .string()
    .trim()
    .min(5, "Please describe the issue in at least 5 characters.")
    .max(3000),
  guestEmail: z.string().trim().email().optional().or(z.literal("")),
  topicSlug: z.string().trim().max(100).optional(),
  levelNumber: z.number().int().min(1).max(20).optional(),
  screenshotUrl: z.string().max(1_600_000).optional(),
  userCode: z.string().max(10000).optional(),
  browserInfo: z.string().max(500).optional(),
});

export const adminUpdateFeedbackSchema = z.object({
  status: feedbackStatusSchema.optional(),
  priority: feedbackPrioritySchema.optional(),
  internalNotes: z.string().max(3000).optional(),
  replyMessage: z.string().trim().min(1).max(2000).optional(),
});
