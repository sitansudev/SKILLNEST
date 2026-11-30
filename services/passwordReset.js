import prisma from "@/lib/prisma";
import { hashToken } from "@/lib/tokens";

// Returns the token record only if it exists, is unused, and has not expired.
export async function findValidResetToken(token) {
  if (!token || typeof token !== "string") return null;
  const record = await prisma.passwordResetToken.findUnique({ where: { tokenHash: hashToken(token) } });
  if (!record || record.usedAt || record.expiresAt < new Date()) return null;
  return record;
}
