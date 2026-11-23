import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";

async function ensureValidTaxonomy(subjectId, chapterId) {
  const chapter = await prisma.chapter.findFirst({
    where: { id: chapterId, subjectId },
    select: { id: true }
  });

  if (!chapter) {
    throw new AppError("Chapter does not belong to the selected subject", 400);
  }
}

const includeTaxonomy = {
  subject: { select: { id: true, name: true, slug: true } },
  chapter: { select: { id: true, name: true, slug: true } }
};

export async function createPyq(input) {
  await ensureValidTaxonomy(input.subjectId, input.chapterId);

  return prisma.pyq.create({
    data: input,
    include: includeTaxonomy
  });
}

export async function listPublishedPyqs(filters) {
  return prisma.pyq.findMany({
    where: {
      status: "PUBLISHED",
      ...(filters.subjectId ? { subjectId: filters.subjectId } : {}),
      ...(filters.chapterId ? { chapterId: filters.chapterId } : {}),
      ...(filters.exam ? { exam: filters.exam } : {}),
      ...(filters.year ? { year: filters.year } : {})
    },
    orderBy: [{ year: "desc" }, { createdAt: "desc" }],
    include: includeTaxonomy
  });
}

export async function getPublishedPyq(pyqId) {
  const pyq = await prisma.pyq.findFirst({
    where: { id: pyqId, status: "PUBLISHED" },
    include: includeTaxonomy
  });

  if (!pyq) {
    throw new AppError("PYQ not found", 404);
  }

  return pyq;
}

export async function updatePyqStatus(pyqId, status) {
  const pyq = await prisma.pyq.findUnique({ where: { id: pyqId } });

  if (!pyq) {
    throw new AppError("PYQ not found", 404);
  }

  return prisma.pyq.update({
    where: { id: pyqId },
    data: { status }
  });
}

export async function savePyq(userId, pyqId) {
  await getPublishedPyq(pyqId);

  await prisma.savedPyq.upsert({
    where: { userId_pyqId: { userId, pyqId } },
    create: { userId, pyqId },
    update: {}
  });
}

export async function unsavePyq(userId, pyqId) {
  await prisma.savedPyq.deleteMany({
    where: { userId, pyqId }
  });
}

export async function listSavedPyqs(userId) {
  const savedPyqs = await prisma.savedPyq.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: {
      pyq: { include: includeTaxonomy }
    }
  });

  return savedPyqs
    .filter((item) => item.pyq.status === "PUBLISHED")
    .map((item) => item.pyq);
}
