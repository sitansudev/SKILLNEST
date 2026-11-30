"use server";

import { revalidatePath } from "next/cache";
import prisma from "@/lib/prisma";
import { getCurrentUser } from "@/lib/session";

export async function toggleBookmarkAction(resourceId) {
  const user = await getCurrentUser();
  if (!user) return { ok: false, message: "Log in to save resources." };

  const resource = await prisma.resource.findFirst({ where: { id: resourceId, status: "PUBLISHED" }, select: { id: true } });
  if (!resource) return { ok: false, message: "Resource not found." };

  const key = { userId_resourceId: { userId: user.id, resourceId } };
  const existing = await prisma.bookmark.findUnique({ where: key });
  if (existing) await prisma.bookmark.delete({ where: key });
  else await prisma.bookmark.create({ data: { userId: user.id, resourceId } });

  revalidatePath("/dashboard");
  return { ok: true, saved: !existing, message: existing ? "Removed from saved." : "Saved to your dashboard." };
}
