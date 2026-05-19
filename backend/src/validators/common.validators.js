import Joi from 'joi';
import { OBJECT_ID_HEX } from './fieldRules.js';

export const objectId = Joi.string()
  .pattern(OBJECT_ID_HEX)
  .required()
  .messages({ 'string.pattern.base': 'Invalid id format' });

export const objectIdOptional = Joi.string()
  .pattern(OBJECT_ID_HEX)
  .messages({ 'string.pattern.base': 'Invalid id format' });

export const paginationQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  role: Joi.string().valid('ADMIN', 'INSTRUCTOR', 'LEARNER').optional(),
  approvalStatus: Joi.string().valid('PENDING', 'APPROVED').optional(),
  activeStatus: Joi.string().valid('ACTIVE', 'DEACTIVE').optional(),
  courseId: Joi.string().pattern(OBJECT_ID_HEX).optional().messages({
    'string.pattern.base': 'Invalid course id filter',
  }),
}).messages({
  'number.base': 'page and limit must be numbers',
  'number.min': 'page must be at least {#limit}',
});
