import { z } from "zod";

export const createCourseSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(5000).optional(),
  thumbnailUrl: z.string().url().optional(),
  subjectId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().default("DRAFT")
});

export const createVideoSchema = z.object({
  title: z.string().trim().min(2).max(150),
  description: z.string().trim().max(5000).optional(),
  streamingUrl: z.string().url(),
  durationSec: z.coerce.number().int().positive().optional(),
  position: z.coerce.number().int().min(0),
  chapterId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().default("DRAFT")
});

export const progressSchema = z.object({
  watchedSec: z.coerce.number().int().min(0),
  completed: z.boolean().optional().default(false)
});