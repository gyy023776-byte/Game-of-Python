import { z } from "zod";

export const topicStatusSchema = z.enum([
  "LOCKED",
  "UNLOCKED",
  "IN_PROGRESS",
  "COMPLETED",
  "MASTERED",
]);

export const experienceLevelSchema = z.enum(["NONE", "SOME", "EXPERIENCED"]);

export const progressUpdateSchema = z.object({
  topicSlug: z.string().min(1).max(100),
  status: topicStatusSchema.optional(),
  percent: z.number().int().min(0).max(100).optional(),
  currentLevel: z.number().int().min(1).max(20).optional(),
  xpDelta: z.number().int().min(0).max(500).default(0),
  timeSpentDeltaSec: z.number().int().min(0).max(7200).default(0),
  passedAttempt: z.boolean().optional(),
});

export const guestTopicProgressSchema = z.object({
  status: topicStatusSchema,
  percent: z.number().int().min(0).max(100),
  currentLevel: z.number().int().min(1).max(20),
  xpEarned: z.number().int().min(0).max(10000),
  timeSpentSec: z.number().int().min(0).max(1000000),
  attemptsCount: z.number().int().min(0).max(10000),
  correctCount: z.number().int().min(0).max(10000),
  lastAccessedAt: z.string().optional(),
});

export const mergeProgressSchema = z.object({
  xp: z.number().int().min(0).max(100000),
  onboardingCompleted: z.boolean(),
  experienceLevel: experienceLevelSchema.nullable().optional(),
  topics: z.record(z.string(), guestTopicProgressSchema),
  activityDates: z
    .record(
      z.string().regex(/^\d{4}-\d{2}-\d{2}$/),
      z.object({
        xpEarned: z.number().int().min(0),
        lessons: z.number().int().min(0),
      })
    )
    .optional(),
});

export const onboardingSchema = z.object({
  experienceLevel: experienceLevelSchema,
});
