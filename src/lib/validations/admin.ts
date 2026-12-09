import { z } from "zod";

export const gameTypeSchema = z.enum([
  "DRAG_DROP",
  "FILL_BLANK",
  "BUG_HUNTER",
  "OUTPUT_PREDICTOR",
  "CODE_CHALLENGE",
  "MINI_ADVENTURE",
]);

export const adminUpdateLessonSchema = z.object({
  kind: z.literal("lesson"),
  lessonId: z.string().min(1),
  title: z.string().trim().min(2).max(120),
  explanation: z.string().trim().min(10).max(1500),
});

export const adminUpsertLevelSchema = z.object({
  kind: z.literal("level"),
  levelId: z.string().optional(),
  lessonId: z.string().min(1),
  levelNumber: z.number().int().min(1).max(20),
  title: z.string().trim().min(2).max(120),
  prompt: z.string().trim().min(5).max(1500),
  gameType: gameTypeSchema,
  difficulty: z.number().int().min(1).max(5).default(1),
  starterCode: z.string().max(10000).nullable().optional(),
  solutionCode: z.string().max(10000).nullable().optional(),
  config: z.record(z.string(), z.unknown()),
  hints: z.array(z.string().trim().min(1).max(400)).min(1).max(3),
  xpReward: z.number().int().min(5).max(200).default(15),
});

export const adminUpsertVideoSchema = z.object({
  kind: z.literal("video"),
  topicId: z.string().min(1),
  title: z.string().trim().min(2).max(140),
  provider: z.enum(["youtube", "vimeo", "cloudflare"]).default("youtube"),
  embedUrl: z.string().trim().url(),
  durationSec: z.number().int().min(30).max(1800).default(180),
  transcript: z.string().trim().min(10).max(20000),
});

export const adminDeleteLevelSchema = z.object({
  kind: z.literal("level"),
  id: z.string().min(1),
});
