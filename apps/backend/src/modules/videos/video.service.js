import { prisma } from "../../database/prisma.js";
import { AppError } from "../../shared/errors/AppError.js";

const courseInclude = {
  subject: { select: { id: true, name: true, slug: true } },
  videos: {
    where: { status: "PUBLISHED" },
    orderBy: { position: "asc" }
  }
};

export async function createCourse(input) {
  return prisma.course.create({
    data: input,
    include: { subject: { select: { id: true, name: true, slug: true } } }
  });
}

export async function listCourses(subjectId) {
  return prisma.course.findMany({
    where: {
      status: "PUBLISHED",
      ...(subjectId ? { subjectId } : {})
    },
    orderBy: { createdAt: "desc" },
    include: courseInclude
  });
}

export async function getCourse(courseId) {
  const course = await prisma.course.findFirst({
    where: { id: courseId, status: "PUBLISHED" },
    include: courseInclude
  });

  if (!course) throw new AppError("Course not found", 404);
  return course;
}

export async function createVideo(courseId, input) {
  const course = await prisma.course.findUnique({
    where: { id: courseId },
    select: { id: true, subjectId: true }
  });

  if (!course) throw new AppError("Course not found", 404);

  const chapter = await prisma.chapter.findFirst({
    where: { id: input.chapterId, subjectId: course.subjectId }
  });

  if (!chapter) {
    throw new AppError("Chapter does not belong to this course subject", 400);
  }

  return prisma.video.create({
    data: { ...input, courseId }
  });
}

export async function enroll(userId, courseId) {
  await getCourse(courseId);

  await prisma.enrollment.upsert({
    where: { userId_courseId: { userId, courseId } },
    create: { userId, courseId },
    update: {}
  });
}

export async function listEnrolledCourses(userId) {
  const enrollments = await prisma.enrollment.findMany({
    where: { userId },
    orderBy: { createdAt: "desc" },
    include: { course: { include: courseInclude } }
  });

  return enrollments.map((item) => item.course);
}

export async function updateProgress(userId, videoId, input) {
  const video = await prisma.video.findFirst({
    where: { id: videoId, status: "PUBLISHED" },
    select: { id: true, courseId: true, durationSec: true }
  });

  if (!video) throw new AppError("Video not found", 404);

  const enrollment = await prisma.enrollment.findUnique({
    where: { userId_courseId: { userId, courseId: video.courseId } }
  });

  if (!enrollment) throw new AppError("Enroll in the course before tracking progress", 403);

  if (video.durationSec && input.watchedSec > video.durationSec) {
    throw new AppError("watchedSec cannot exceed video duration", 400);
  }

  return prisma.videoProgress.upsert({
    where: { userId_videoId: { userId, videoId } },
    create: {
      userId,
      videoId,
      watchedSec: input.watchedSec,
      completed: input.completed
    },
    update: {
      watchedSec: input.watchedSec,
      completed: input.completed,
      lastWatchedAt: new Date()
    }
  });
}