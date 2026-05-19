import Joi from 'joi';
import { ATTACHMENT_KIND } from '../utils/attachmentTypes.js';

export const chapterFileKindQuery = Joi.object({
  kind: Joi.string()
    .valid(...Object.values(ATTACHMENT_KIND))
    .required()
    .messages({
      'any.only': 'kind must be PDF, DOC, VIDEO, or SCORM',
      'any.required': 'Query parameter kind is required',
    }),
});
