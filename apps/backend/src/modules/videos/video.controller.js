import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import * as videoService from "./video.service.js";
import {
  createCourseSchema,
  createVideoSchema,
  progressSchema
} from "./video.validation.js";

export const createCourse = asyncHandler(async (req, res) => {
  const course = await videoService.createCourse(createCourseSchema.parse(req.body));
  res.status(201).json({ success: true, data: { course } });
});

export const listCourses = asyncHandler(async (req, res) => {
  const courses = await videoService.listCourses(req.query.subjectId);
  res.status(200).json({ success: true, data: { courses } });
});

export const getCourse = asyncHandler(async (req, res) => {
  const course = await videoService.getCourse(req.params.courseId);
  res.status(200).json({ success: true, data: { course } });
});

export const createVideo = asyncHandler(async (req, res) => {
  const video = await videoService.createVideo(
    req.params.courseId,
    createVideoSchema.parse(req.body)
  );

  res.status(201).json({ success: true, data: { video } });
});

export const enroll = asyncHandler(async (req, res) => {
  await videoService.enroll(req.user.id, req.params.courseId);
  res.status(201).json({ success: true, message: "Course enrolled successfully" });
});

export const enrolledCourses = asyncHandler(async (req, res) => {
  const courses = await videoService.listEnrolledCourses(req.user.id);
  res.status(200).json({ success: true, data: { courses } });
});

export const updateProgress = asyncHandler(async (req, res) => {
  const progress = await videoService.updateProgress(
    req.user.id,
    req.params.videoId,
    progressSchema.parse(req.body)
  );

  res.status(200).json({ success: true, data: { progress } });
});