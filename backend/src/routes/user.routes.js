import { Router } from 'express';
import {
  createUser,
  deleteUser,
  getUserById,
  listUsers,
  updateUser,
} from '../controllers/userController.js';
import { authenticate } from '../middleware/auth.js';
import { authorize, ROLES } from '../middleware/roles.js';
import { validateBody, validateParams, validateQuery } from '../middleware/validate.js';
import { paginationQuery } from '../validators/common.validators.js';
import { createUserSchema, updateUserSchema } from '../validators/user.validators.js';
import Joi from 'joi';

const router = Router();

const idParam = Joi.object({
  id: Joi.string().pattern(/^[0-9a-fA-F]{24}$/).required(),
});

router.use(authenticate);

router.get(
  '/',
  authorize(ROLES.ADMIN, ROLES.INSTRUCTOR),
  validateQuery(paginationQuery),
  listUsers
);

router.post('/', authorize(ROLES.ADMIN), validateBody(createUserSchema), createUser);
router.get('/:id', authorize(ROLES.ADMIN), validateParams(idParam), getUserById);
router.patch(
  '/:id',
  authorize(ROLES.ADMIN),
  validateParams(idParam),
  validateBody(updateUserSchema),
  updateUser
);
router.delete('/:id', authorize(ROLES.ADMIN), validateParams(idParam), deleteUser);

export default router;
