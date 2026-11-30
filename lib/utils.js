import crypto from "crypto";

export const TYPE_LABELS = { NOTE: "Notes", VIDEO: "Video lesson", LINK: "Link", PDF: "PDF", DOWNLOAD: "Download" };
export const DIFFICULTY_LABELS = { BEGINNER: "Beginner", INTERMEDIATE: "Intermediate", ADVANCED: "Advanced" };

export function slugify(text) {
  return text
    .toLowerCase()
    .normalize("NFKD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "")
    .slice(0, 150);
}

export const randomSuffix = () => crypto.randomBytes(3).toString("hex");

export function formatDate(date) {
  return new Intl.DateTimeFormat("en-GB", { dateStyle: "medium" }).format(new Date(date));
}

// Only allow same-site relative paths after login.
export function safeCallbackUrl(value, fallback = "/dashboard") {
  return typeof value === "string" && value.startsWith("/") && !value.startsWith("//") ? value : fallback;
}
