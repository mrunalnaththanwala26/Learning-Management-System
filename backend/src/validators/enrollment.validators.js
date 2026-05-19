import Joi from 'joi';
import { PROGRESS_STATUS } from '../models/Enrollment.js';
import { OBJECT_ID_HEX } from './fieldRules.js';

export const enrollmentListQuery = Joi.object({
  page: Joi.number().integer().min(1).default(1),
  limit: Joi.number().integer().min(1).max(100).default(10),
  courseId: Joi.string()
    .pattern(OBJECT_ID_HEX)
    .optional()
    .messages({ 'string.pattern.base': 'Invalid course id filter' }),
  learnerId: Joi.string()
    .pattern(OBJECT_ID_HEX)
    .optional()
    .messages({ 'string.pattern.base': 'Invalid learner id filter' }),
});

export const createEnrollmentSchema = Joi.object({
  learnerId: Joi.string()
    .trim()
    .pattern(OBJECT_ID_HEX)
    .required()
    .messages({
      'string.pattern.base': 'Invalid learner id',
      'string.empty': 'Learner is required',
    }),
  courseId: Joi.string()
    .trim()
    .pattern(OBJECT_ID_HEX)
    .required()
    .messages({
      'string.pattern.base': 'Invalid course id',
      'string.empty': 'Course is required',
    }),
});

export const updateProgressSchema = Joi.object({
  chapterId: Joi.string()
    .trim()
    .pattern(OBJECT_ID_HEX)
    .required()
    .messages({
      'string.pattern.base': 'Invalid chapter id',
      'string.empty': 'Chapter is required',
    }),
  status: Joi.string()
    .valid(PROGRESS_STATUS.PENDING, PROGRESS_STATUS.IN_PROGRESS, PROGRESS_STATUS.COMPLETE)
    .required()
    .messages({
      'any.only': 'status must be PENDING, IN_PROGRESS, or COMPLETE',
      'any.required': 'status is required',
    }),
});
