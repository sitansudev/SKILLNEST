import { Router } from "express";
import * as pyqController from "./pyq.controller.js";
import {
  authenticate,
  authorize
} from "../../shared/middlewares/auth.middleware.js";

export const pyqRouter = Router();
export const adminPyqRouter = Router();

pyqRouter.get("/me/saved", authenticate, pyqController.listSavedPyqs);
pyqRouter.get("/", pyqController.listPyqs);
pyqRouter.get("/:pyqId", pyqController.getPyq);
pyqRouter.post("/:pyqId/save", authenticate, pyqController.savePyq);
pyqRouter.delete("/:pyqId/save", authenticate, pyqController.unsavePyq);

adminPyqRouter.post(
  "/pyqs",
  authenticate,
  authorize("ADMIN"),
  pyqController.createPyq
);

adminPyqRouter.patch(
  "/pyqs/:pyqId/status",
  authenticate,
  authorize("ADMIN"),
  pyqController.updatePyqStatus
);
