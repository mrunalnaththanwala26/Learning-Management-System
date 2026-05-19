import Joi from 'joi';
import { ACTIVE_STATUS, APPROVAL_STATUS } from '../models/Course.js';
import { FIELD_MSG, OBJECT_ID_HEX } from './fieldRules.js';

export const createCourseSchema = Joi.object({
  title: Joi.string()
    .trim()
    .min(2)
    .max(200)
    .required()
    .messages({
      'string.min': FIELD_MSG.titleCourse,
      'string.max': FIELD_MSG.titleCourse,
      'string.empty': 'Title is required',
    }),
  description: Joi.string().allow('').max(10000).default('').messages({
    'string.max': 'Description must be at most 10000 characters',
  }),
  createdBy: Joi.string()
    .pattern(OBJECT_ID_HEX)
    .optional()
    .messages({ 'string.pattern.base': 'Instructor id must be a valid 24-character hex id' }),
  approvalStatus: Joi.string().valid(APPROVAL_STATUS.PENDING, APPROVAL_STATUS.APPROVED).messages({
    'any.only': 'approvalStatus must be PENDING or APPROVED',
  }),
  activeStatus: Joi.string().valid(ACTIVE_STATUS.ACTIVE, ACTIVE_STATUS.DEACTIVE).messages({
    'any.only': 'activeStatus must be ACTIVE or DEACTIVE',
  }),
});

export const updateCourseSchema = Joi.object({
  title: Joi.string().trim().min(2).max(200).messages({
    'string.min': FIELD_MSG.titleCourse,
    'string.max': FIELD_MSG.titleCourse,
  }),
  description: Joi.string().allow('').max(10000).messages({
    'string.max': 'Description must be at most 10000 characters',
  }),
  approvalStatus: Joi.string().valid(APPROVAL_STATUS.PENDING, APPROVAL_STATUS.APPROVED),
  activeStatus: Joi.string().valid(ACTIVE_STATUS.ACTIVE, ACTIVE_STATUS.DEACTIVE),
})
  .min(1)
  .messages({ 'object.min': 'Provide at least one field to update' });

export const activeStatusSchema = Joi.object({
  activeStatus: Joi.string()
    .valid(ACTIVE_STATUS.ACTIVE, ACTIVE_STATUS.DEACTIVE)
    .required()
    .messages({
      'any.only': 'activeStatus must be ACTIVE or DEACTIVE',
      'any.required': 'activeStatus is required',
    }),
});
