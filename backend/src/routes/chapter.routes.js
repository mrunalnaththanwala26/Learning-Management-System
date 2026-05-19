import { Router } from 'express';
import {
  createChapter,
  deleteChapter,
  listChaptersByCourse,
  updateChapter,
} from '../controllers/chapterController.js';
import {
  deleteChapterFile,
  downloadChapterFile,
  uploadChapterFile,
} from '../controllers/chapterFilesController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, ROLES } from '../middleware/roles.js';
import { chapterFileUpload } from '../middleware/chapterUpload.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { chapterFileKindQuery } from '../validators/chapterFiles.validators.js';
import { createChapterSchema, updateChapterSchema } from '../validators/chapter.validators.js';
import Joi from 'joi';

const router = Router();

const courseIdParam = Joi.object({
  courseId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

const chapterIdParam = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

const chapterIdUploadParam = Joi.object({
  chapterId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

const chapterFileParams = Joi.object({
  chapterId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
  fileId: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

router.use(authenticate);

router.get(
  '/courses/:courseId/chapters',
  validateParams(courseIdParam),
  listChaptersByCourse
);

router.post(
  '/courses/:courseId/chapters',
  validateParams(courseIdParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateBody(createChapterSchema),
  createChapter
);

router.patch(
  '/chapters/:id',
  validateParams(chapterIdParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateBody(updateChapterSchema),
  updateChapter
);

router.delete(
  '/chapters/:id',
  validateParams(chapterIdParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  deleteChapter
);

router.post(
  '/chapters/:chapterId/files',
  validateParams(chapterIdUploadParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateQuery(chapterFileKindQuery),
  chapterFileUpload.single('file'),
  uploadChapterFile
);

router.delete(
  '/chapters/:chapterId/files/:fileId',
  validateParams(chapterFileParams),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  deleteChapterFile
);

router.get(
  '/chapters/:chapterId/files/:fileId/download',
  validateParams(chapterFileParams),
  downloadChapterFile
);

export default router;
