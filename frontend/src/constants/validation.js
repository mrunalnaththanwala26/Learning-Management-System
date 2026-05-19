/** Align with backend Joi / Mongoose limits */
export const LIMITS = {
  emailMax: 254,
  passwordMin: 8,
  passwordMax: 128,
  nameMin: 2,
  nameMax: 120,
  courseTitleMin: 2,
  courseTitleMax: 200,
  courseDescriptionMax: 10000,
  chapterTitleMin: 1,
  chapterTitleMax: 200,
  chapterContentMax: 50000,
};

export function normalizeEmail(email) {
  return String(email || '').trim().toLowerCase();
}
