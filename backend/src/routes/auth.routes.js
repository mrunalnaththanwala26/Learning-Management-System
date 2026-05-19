import { Router } from 'express';
import {
  forgotPassword,
  login,
  me,
  resetPassword,
} from '../controllers/authController.js';
import { authenticate } from '../middleware/auth.js';
import { forgotPasswordLimiter } from '../middleware/authRateLimit.js';
import { validateBody } from '../middleware/validate.js';
import {
  forgotPasswordSchema,
  loginSchema,
  resetPasswordSchema,
} from '../validators/auth.validators.js';

const router = Router();

router.post('/login', validateBody(loginSchema), login);
router.post(
  '/forgot-password',
  forgotPasswordLimiter,
  validateBody(forgotPasswordSchema),
  forgotPassword
);
router.post('/reset-password', validateBody(resetPasswordSchema), resetPassword);
router.get('/me', authenticate, me);

export default router;
