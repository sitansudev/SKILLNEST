import { AppError } from "../../shared/errors/AppError.js";
import { asyncHandler } from "../../shared/utils/asyncHandler.js";
import * as pyqService from "./pyq.service.js";
import {
  createPyqSchema,
  updatePyqStatusSchema
} from "./pyq.validation.js";

export const createPyq = asyncHandler(async (req, res) => {
  const pyq = await pyqService.createPyq(createPyqSchema.parse(req.body));

  res.status(201).json({
    success: true,
    message: "PYQ created successfully",
    data: { pyq }
  });
});

export const listPyqs = asyncHandler(async (req, res) => {
  const year = req.query.year ? Number(req.query.year) : undefined;

  if (year && (!Number.isInteger(year) || year < 1900 || year > 2100)) {
    throw new AppError("year must be a valid four-digit year", 400);
  }

  const pyqs = await pyqService.listPublishedPyqs({
    subjectId: req.query.subjectId,
    chapterId: req.query.chapterId,
    exam: req.query.exam,
    year
  });

  res.status(200).json({
    success: true,
    data: { pyqs }
  });
});

export const getPyq = asyncHandler(async (req, res) => {
  const pyq = await pyqService.getPublishedPyq(req.params.pyqId);

  res.status(200).json({
    success: true,
    data: { pyq }
  });
});

export const updatePyqStatus = asyncHandler(async (req, res) => {
  const { status } = updatePyqStatusSchema.parse(req.body);
  const pyq = await pyqService.updatePyqStatus(req.params.pyqId, status);

  res.status(200).json({
    success: true,
    message: "PYQ status updated successfully",
    data: { pyq }
  });
});

export const savePyq = asyncHandler(async (req, res) => {
  await pyqService.savePyq(req.user.id, req.params.pyqId);

  res.status(201).json({
    success: true,
    message: "PYQ saved successfully"
  });
});

export const unsavePyq = asyncHandler(async (req, res) => {
  await pyqService.unsavePyq(req.user.id, req.params.pyqId);
  res.status(204).send();
});

export const listSavedPyqs = asyncHandler(async (req, res) => {
  const pyqs = await pyqService.listSavedPyqs(req.user.id);

  res.status(200).json({
    success: true,
    data: { pyqs }
  });
});
