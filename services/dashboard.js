import prisma from "@/lib/prisma";
import { resourceInclude } from "@/services/resources";

export async function getStudentDashboard(userId) {
  const published = { status: "PUBLISHED" };
  const [recent, saved, allViews] = await Promise.all([
    prisma.resourceView.findMany({
      where: { userId, resource: published },
      orderBy: { viewedAt: "desc" },
      take: 6,
      include: { resource: { include: resourceInclude } },
    }),
    prisma.bookmark.findMany({
      where: { userId, resource: published },
      orderBy: { createdAt: "desc" },
      take: 12,
      include: { resource: { include: resourceInclude } },
    }),
    prisma.resourceView.findMany({
      where: { userId, resource: published },
      select: { viewCount: true, resource: { select: { topic: { select: { subject: { select: { name: true, slug: true, branch: { select: { name: true, slug: true } } } } } } } } },
      take: 500,
    }),
  ]);

  const bySubject = new Map();
  for (const v of allViews) {
    const s = v.resource.topic.subject;
    const entry = bySubject.get(s.slug) ?? { ...s, views: 0, resources: 0 };
    entry.views += v.viewCount;
    entry.resources += 1;
    bySubject.set(s.slug, entry);
  }
  const subjects = [...bySubject.values()].sort((a, b) => b.views - a.views);

  return { recent: recent.map((v) => v.resource), saved: saved.map((b) => b.resource), subjects };
}
