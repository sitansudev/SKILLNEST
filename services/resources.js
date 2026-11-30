import prisma from "@/lib/prisma";
import { randomSuffix, slugify } from "@/lib/utils";

export const PAGE_SIZE = 12;
const TYPES = ["NOTE", "VIDEO", "LINK", "PDF", "DOWNLOAD"];
const LEVELS = ["BEGINNER", "INTERMEDIATE", "ADVANCED"];

export const resourceInclude = {
  topic: { include: { subject: { include: { branch: true } } } },
  category: true,
  tags: true,
  author: { select: { name: true } },
};

export async function listResources(params = {}) {
  const q = params.q?.trim().slice(0, 100);
  const type = TYPES.includes(params.type) ? params.type : undefined;
  const difficulty = LEVELS.includes(params.difficulty) ? params.difficulty : undefined;
  const page = Math.max(1, parseInt(params.page, 10) || 1);

  const where = {
    status: "PUBLISHED",
    ...(type && { type }),
    ...(difficulty && { difficulty }),
    ...(q && {
      OR: [
        { title: { contains: q } },
        { description: { contains: q } },
        { tags: { some: { name: { contains: q } } } },
      ],
    }),
    topic: {
      ...(params.topic && { slug: params.topic }),
      subject: {
        ...(params.subject && { slug: params.subject }),
        ...(params.branch && { branch: { slug: params.branch } }),
      },
    },
  };

  const [items, total] = await Promise.all([
    prisma.resource.findMany({
      where,
      include: resourceInclude,
      orderBy: { publishedAt: "desc" },
      skip: (page - 1) * PAGE_SIZE,
      take: PAGE_SIZE,
    }),
    prisma.resource.count({ where }),
  ]);
  return { items, total, page, pageCount: Math.max(1, Math.ceil(total / PAGE_SIZE)) };
}

export async function getTaxonomy() {
  return prisma.scienceBranch.findMany({
    orderBy: { name: "asc" },
    include: { subjects: { orderBy: { name: "asc" }, include: { topics: { orderBy: { name: "asc" } } } } },
  });
}

export async function getPublishedBySlug(slug) {
  return prisma.resource.findFirst({ where: { slug, status: "PUBLISHED" }, include: resourceInclude });
}

export async function getRelated(resource, limit = 4) {
  return prisma.resource.findMany({
    where: {
      status: "PUBLISHED",
      id: { not: resource.id },
      OR: [{ topicId: resource.topicId }, { topic: { subjectId: resource.topic.subjectId } }],
    },
    include: resourceInclude,
    orderBy: { publishedAt: "desc" },
    take: limit,
  });
}

export async function isBookmarked(userId, resourceId) {
  const row = await prisma.bookmark.findUnique({ where: { userId_resourceId: { userId, resourceId } } });
  return Boolean(row);
}

export async function recordView(userId, resourceId) {
  await prisma.resourceView.upsert({
    where: { userId_resourceId: { userId, resourceId } },
    create: { userId, resourceId },
    update: { viewCount: { increment: 1 }, viewedAt: new Date() },
  });
}

/* Admin helpers */

export const listAllResources = () =>
  prisma.resource.findMany({ include: resourceInclude, orderBy: { updatedAt: "desc" } });

export const getResourceById = (id) =>
  prisma.resource.findUnique({ where: { id }, include: resourceInclude });

export const listCategories = () => prisma.category.findMany({ orderBy: { name: "asc" } });

async function uniqueSlug(title) {
  const base = slugify(title) || "resource";
  const taken = await prisma.resource.findUnique({ where: { slug: base } });
  return taken ? `${base}-${randomSuffix()}` : base;
}

function tagConnections(tagString = "") {
  const names = [...new Set(tagString.split(",").map((t) => t.trim().toLowerCase()).filter(Boolean))].slice(0, 10);
  return names
    .map((name) => ({ name: name.slice(0, 60), slug: slugify(name) }))
    .filter((t) => t.slug)
    .map((t) => ({ where: { slug: t.slug }, create: t }));
}

function toData(input) {
  return {
    title: input.title,
    description: input.description,
    content: input.type === "NOTE" ? input.content : null,
    type: input.type,
    url: input.type === "NOTE" ? null : input.url,
    difficulty: input.difficulty,
    topicId: input.topicId,
    categoryId: input.categoryId || null,
  };
}

export async function createResource(input, authorId) {
  return prisma.resource.create({
    data: {
      ...toData(input),
      slug: await uniqueSlug(input.title),
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? new Date() : null,
      authorId,
      tags: { connectOrCreate: tagConnections(input.tags) },
    },
  });
}

export async function updateResource(id, input) {
  const current = await prisma.resource.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!current) return null;
  return prisma.resource.update({
    where: { id },
    data: {
      ...toData(input),
      status: input.status,
      publishedAt: input.status === "PUBLISHED" ? current.publishedAt ?? new Date() : current.publishedAt,
      tags: { set: [], connectOrCreate: tagConnections(input.tags) },
    },
  });
}

export async function setResourceStatus(id, status) {
  const current = await prisma.resource.findUnique({ where: { id }, select: { publishedAt: true } });
  if (!current) return null;
  return prisma.resource.update({
    where: { id },
    data: { status, publishedAt: status === "PUBLISHED" ? current.publishedAt ?? new Date() : current.publishedAt },
  });
}

export const deleteResource = (id) => prisma.resource.delete({ where: { id } });
