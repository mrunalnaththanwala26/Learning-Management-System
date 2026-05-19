/** Shared strings for Joi — keep in sync with Mongoose models */
export const FIELD_MSG = {
  objectId24: 'Must be a 24-character hexadecimal id',
  email: 'Must be a valid email address',
  passwordLen: 'Password must be between 8 and 128 characters',
  nameLen: 'Name must be between 2 and 120 characters',
  titleCourse: 'Title must be between 2 and 200 characters',
  titleChapter: 'Title must be between 1 and 200 characters',
};

export const OBJECT_ID_HEX = /^[0-9a-fA-F]{24}$/;
export const RESET_TOKEN_HEX = /^[a-fA-F0-9]{64}$/;
