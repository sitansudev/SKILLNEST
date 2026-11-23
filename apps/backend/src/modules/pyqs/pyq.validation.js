import { z } from "zod";

export const createPyqSchema = z.object({
  question: z.string().trim().min(5).max(10000),
  answer: z.string().trim().max(10000).optional(),
  year: z.coerce.number().int().min(1900).max(2100),
  exam: z.string().trim().min(2).max(100),
  subjectId: z.string().min(1),
  chapterId: z.string().min(1),
  status: z.enum(["DRAFT", "PUBLISHED"]).optional().default("DRAFT")
});

export const updatePyqStatusSchema = z.object({
  status: z.enum(["DRAFT", "PUBLISHED", "ARCHIVED"])
});
