import { Router } from 'express';
import {
  createEnrollment,
  getEnrollmentById,
  listEnrollments,
  updateProgress,
} from '../controllers/enrollmentController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, ROLES } from '../middleware/roles.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import {
  createEnrollmentSchema,
  enrollmentListQuery,
  updateProgressSchema,
} from '../validators/enrollment.validators.js';
import Joi from 'joi';

const router = Router();

const idParam = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

router.use(authenticate);

router.get('/', validateQuery(enrollmentListQuery), listEnrollments);

router.post(
  '/',
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateBody(createEnrollmentSchema),
  createEnrollment
);

router.get('/:id', validateParams(idParam), getEnrollmentById);

router.patch(
  '/:id/progress',
  validateParams(idParam),
  authorize(ROLES.LEARNER),
  validateBody(updateProgressSchema),
  updateProgress
);

export default router;
