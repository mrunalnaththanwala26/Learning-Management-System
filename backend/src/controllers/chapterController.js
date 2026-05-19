import { Chapter } from '../models/Chapter.js';
import { Course } from '../models/Course.js';
import { Enrollment } from '../models/Enrollment.js';
import { PROGRESS_STATUS } from '../models/Enrollment.js';
import { ROLES } from '../models/User.js';
import { unlinkChapterAttachments } from '../utils/chapterStorage.js';
import {
  assertInstructorOwnsCourse,
  getCourseOrThrow,
  learnerCanViewCourse,
} from '../utils/courseHelpers.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';

async function assertCanAccessCourseForChapters(courseId, user) {
  const course = await getCourseOrThrow(courseId);

  if (user.role === ROLES.LEARNER) {
    const enrolled = await Enrollment.exists({
      learnerId: user.id,
      courseId,
    });
    if (!enrolled || !learnerCanViewCourse(course)) {
      throw new ApiError(403, 'Access denied');
    }
    return course;
  }

  if (user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, user.id);
    return course;
  }

  return course;
}

/** List chapters for a course (ordered). */
export const listChaptersByCourse = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  await assertCanAccessCourseForChapters(courseId, req.user);

  const chapters = await Chapter.find({ courseId }).sort({ createdAt: 1 }).lean();
  res.status(200).json({ success: true, data: chapters });
});

/** Create chapter and link to course + extend enrollment progress rows */
export const createChapter = catchAsync(async (req, res) => {
  const { courseId } = req.params;
  const course = await getCourseOrThrow(courseId);

  if (req.user.role === ROLES.LEARNER) {
    throw new ApiError(403, 'Learners cannot create chapters');
  }
  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  const chapter = await Chapter.create({
    title: req.body.title,
    content: req.body.content ?? '',
    courseId: course._id,
  });

  await Course.updateOne({ _id: course._id }, { $push: { chapters: chapter._id } });

  await Enrollment.updateMany(
    { courseId: course._id },
    {
      $push: {
        progress: { chapterId: chapter._id, status: PROGRESS_STATUS.PENDING },
      },
    }
  );

  res.status(201).json({ success: true, data: chapter });
});

export const updateChapter = catchAsync(async (req, res) => {
  const chapter = await Chapter.findById(req.params.id);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  const course = await getCourseOrThrow(chapter.courseId);
  if (req.user.role === ROLES.LEARNER) {
    throw new ApiError(403, 'Insufficient permissions');
  }
  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  Object.assign(chapter, req.body);
  await chapter.save();

  res.status(200).json({ success: true, data: chapter });
});

export const deleteChapter = catchAsync(async (req, res) => {
  const chapter = await Chapter.findById(req.params.id);
  if (!chapter) throw new ApiError(404, 'Chapter not found');

  const course = await getCourseOrThrow(chapter.courseId);
  if (req.user.role === ROLES.LEARNER) {
    throw new ApiError(403, 'Insufficient permissions');
  }
  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  await unlinkChapterAttachments(chapter._id, chapter.attachments || []);

  await Course.updateOne({ _id: course._id }, { $pull: { chapters: chapter._id } });
  await Enrollment.updateMany(
    { courseId: course._id },
    { $pull: { progress: { chapterId: chapter._id } } }
  );
  await Chapter.deleteOne({ _id: chapter._id });

  res.status(204).send();
});
