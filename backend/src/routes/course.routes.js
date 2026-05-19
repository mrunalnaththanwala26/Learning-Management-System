import { Router } from 'express';
import {
  approveCourse,
  createCourse,
  deleteCourse,
  getCourseById,
  listCourses,
  setActiveStatus,
  updateCourse,
} from '../controllers/courseController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, ROLES } from '../middleware/roles.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { paginationQuery } from '../validators/common.validators.js';
import {
  activeStatusSchema,
  createCourseSchema,
  updateCourseSchema,
} from '../validators/course.validators.js';
import Joi from 'joi';

const router = Router();

const idParam = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

router.use(authenticate);

/** List courses — behavior depends on role (handled in controller) */
router.get('/', validateQuery(paginationQuery), listCourses);

router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateBody(createCourseSchema),
  createCourse
);

router.get('/:id', validateParams(idParam), getCourseById);
router.patch(
  '/:id',
  validateParams(idParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateBody(updateCourseSchema),
  updateCourse
);
router.delete(
  '/:id',
  validateParams(idParam),
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  deleteCourse
);

router.patch(
  '/:id/approve',
  validateParams(idParam),
  authorize(ROLES.ADMIN),
  approveCourse
);

router.patch(
  '/:id/active-status',
  validateParams(idParam),
  authorize(ROLES.ADMIN),
  validateBody(activeStatusSchema),
  setActiveStatus
);

export default router;
