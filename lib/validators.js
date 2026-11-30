import { z } from "zod";

const email = z.string().trim().toLowerCase().email("Enter a valid email address.").max(190);
const password = z
  .string()
  .min(8, "Use at least 8 characters.")
  .max(72, "Use at most 72 characters.")
  .regex(/[A-Za-z]/, "Include at least one letter.")
  .regex(/[0-9]/, "Include at least one number.");

export const loginSchema = z.object({ email, password: z.string().min(1).max(72) });

export const signupSchema = z
  .object({
    name: z.string().trim().min(2, "Enter your name.").max(80),
    email,
    password,
    confirmPassword: z.string(),
  })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

export const forgotSchema = z.object({ email });

export const resetSchema = z
  .object({ token: z.string().min(20).max(200), password, confirmPassword: z.string() })
  .refine((d) => d.password === d.confirmPassword, { path: ["confirmPassword"], message: "Passwords do not match." });

const httpUrl = z
  .string()
  .trim()
  .max(1000)
  .refine((v) => /^https?:\/\//i.test(v) && URL.canParse?.(v) !== false, "Enter a full http(s) URL.");

export const resourceSchema = z
  .object({
    title: z.string().trim().min(3, "Enter a title of at least 3 characters.").max(160),
    description: z.string().trim().min(10, "Describe the resource in at least 10 characters.").max(2000),
    content: z.string().max(50000).optional().or(z.literal("")),
    type: z.enum(["NOTE", "VIDEO", "LINK", "PDF", "DOWNLOAD"]),
    url: httpUrl.optional().or(z.literal("")),
    difficulty: z.enum(["BEGINNER", "INTERMEDIATE", "ADVANCED"]),
    status: z.enum(["DRAFT", "PUBLISHED"]),
    topicId: z.string().min(1, "Choose a topic."),
    categoryId: z.string().optional().or(z.literal("")),
    tags: z.string().max(400).optional().or(z.literal("")),
  })
  .superRefine((d, ctx) => {
    if (d.type === "NOTE" && !d.content?.trim()) ctx.addIssue({ code: "custom", path: ["content"], message: "Notes need content." });
    if (d.type !== "NOTE" && !d.url) ctx.addIssue({ code: "custom", path: ["url"], message: "Add a URL for this resource type." });
  });

export function fieldErrors(error) {
  return Object.fromEntries(Object.entries(error.flatten().fieldErrors).map(([k, v]) => [k, v[0]]));
}
