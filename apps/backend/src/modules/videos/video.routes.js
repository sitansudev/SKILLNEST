import { Router } from "express";
import * as videoController from "./video.controller.js";
import {
  authenticate,
  authorize
} from "../../shared/middlewares/auth.middleware.js";

export const videoRouter = Router();
export const adminVideoRouter = Router();

videoRouter.get("/me/enrolled", authenticate, videoController.enrolledCourses);
videoRouter.get("/", videoController.listCourses);
videoRouter.get("/:courseId", videoController.getCourse);
videoRouter.post("/:courseId/enroll", authenticate, videoController.enroll);
videoRouter.put("/videos/:videoId/progress", authenticate, videoController.updateProgress);

adminVideoRouter.post(
  "/courses",
  authenticate,
  authorize("ADMIN"),
  videoController.createCourse
);

adminVideoRouter.post(
  "/courses/:courseId/videos",
  authenticate,
  authorize("ADMIN"),
  videoController.createVideo
);