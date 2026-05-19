import fs from 'fs/promises';
import { existsSync } from 'fs';
import { Chapter } from '../models/Chapter.js';
import { Enrollment } from '../models/Enrollment.js';
import { ROLES } from '../models/User.js';
import {
  assertInstructorOwnsCourse,
  getCourseOrThrow,
  learnerCanViewCourse,
} from '../utils/courseHelpers.js';
import { absoluteAttachmentPath } from '../utils/chapterStorage.js';
import { getKindFromQuery } from '../utils/attachmentTypes.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';

async function assertChapterWrite(chapterId, user) {
  const chapter = await Chapter.findById(chapterId);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  const course = await getCourseOrThrow(chapter.courseId);

  if (user.role === ROLES.LEARNER) {
    throw new ApiError(403, 'Insufficient permissions');
  }
  if (user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, user.id);
  }

  return chapter;
}

async function assertChapterRead(chapterId, user) {
  const chapter = await Chapter.findById(chapterId);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  const course = await getCourseOrThrow(chapter.courseId);

  if (user.role === ROLES.LEARNER) {
    const enrolled = await Enrollment.exists({
      learnerId: user.id,
      courseId: chapter.courseId,
    });
    if (!enrolled || !learnerCanViewCourse(course)) {
      throw new ApiError(403, 'Access denied');
    }
    return chapter;
  }

  if (user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, user.id);
    return chapter;
  }

  return chapter;
}

export const uploadChapterFile = catchAsync(async (req, res) => {
  const chapter = await assertChapterWrite(req.params.chapterId, req.user);

  if (!req.file) {
    throw new ApiError(400, 'No file uploaded (multipart field name must be "file")');
  }

  const kind = getKindFromQuery(req.query.kind);
  if (!kind) {
    await fs.unlink(req.file.path).catch(() => {});
    throw new ApiError(400, 'Invalid kind');
  }

  chapter.attachments.push({
    originalName: req.file.originalname,
    storedFileName: req.file.filename,
    kind,
    mimeType: req.file.mimetype || 'application/octet-stream',
    size: req.file.size,
  });

  try {
    await chapter.save();
  } catch (e) {
    await fs.unlink(req.file.path).catch(() => {});
    throw e;
  }

  const created = chapter.attachments[chapter.attachments.length - 1];

  res.status(201).json({
    success: true,
    data: created,
  });
});

export const deleteChapterFile = catchAsync(async (req, res) => {
  const chapter = await assertChapterWrite(req.params.chapterId, req.user);

  const att = chapter.attachments.id(req.params.fileId);
  if (!att) throw new ApiError(404, 'Attachment not found');

  const stored = att.storedFileName;
  await att.deleteOne();
  await chapter.save();

  await fs.unlink(absoluteAttachmentPath(chapter._id, stored)).catch(() => {});

  res.status(204).send();
});

export const downloadChapterFile = catchAsync(async (req, res) => {
  const chapter = await assertChapterRead(req.params.chapterId, req.user);

  const att = chapter.attachments.id(req.params.fileId);
  if (!att) throw new ApiError(404, 'Attachment not found');

  const abs = absoluteAttachmentPath(chapter._id, att.storedFileName);
  if (!existsSync(abs)) {
    throw new ApiError(404, 'File missing on server');
  }

  res.download(abs, att.originalName);
});
