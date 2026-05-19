import { Course } from '../models/Course.js';
import { Enrollment, PROGRESS_STATUS } from '../models/Enrollment.js';
import { User, ROLES } from '../models/User.js';
import { assertInstructorOwnsCourse, getCourseOrThrow } from '../utils/courseHelpers.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { getPaginationQuery, paginationMeta } from '../utils/pagination.js';

export const createEnrollment = catchAsync(async (req, res) => {
  const { learnerId, courseId } = req.body;

  const learner = await User.findById(learnerId);
  if (!learner || learner.role !== ROLES.LEARNER) {
    throw new ApiError(400, 'Target user must exist with role LEARNER');
  }

  const course = await Course.findById(courseId);
  if (!course) throw new ApiError(404, 'Course not found');

  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  const dup = await Enrollment.findOne({ learnerId, courseId });
  if (dup) throw new ApiError(409, 'Learner is already enrolled in this course');

  const chapterIds = course.chapters || [];
  const progress = chapterIds.map((chapterId) => ({
    chapterId,
    status: PROGRESS_STATUS.PENDING,
  }));

  const enrollment = await Enrollment.create({ learnerId, courseId, progress });
  const populated = await Enrollment.findById(enrollment._id)
    .populate('learnerId', 'name email role')
    .populate('courseId', 'title approvalStatus activeStatus');

  res.status(201).json({ success: true, data: populated });
});

export const listEnrollments = catchAsync(async (req, res) => {
  const q = req.validatedQuery || req.query;
  const { page, limit, skip } = getPaginationQuery(q);
  const filter = {};

  if (req.user.role === ROLES.LEARNER) {
    filter.learnerId = req.user.id;
  } else if (req.user.role === ROLES.INSTRUCTOR) {
    if (q.courseId) {
      const c = await getCourseOrThrow(q.courseId);
      assertInstructorOwnsCourse(c, req.user.id);
      filter.courseId = c._id;
    } else {
      const mine = await Course.find({ createdBy: req.user.id }).select('_id').lean();
      filter.courseId = { $in: mine.map((x) => x._id) };
    }
  } else if (req.user.role === ROLES.ADMIN) {
    if (q.courseId) filter.courseId = q.courseId;
    if (q.learnerId) filter.learnerId = q.learnerId;
  }

  const [items, total] = await Promise.all([
    Enrollment.find(filter)
      .populate('learnerId', 'name email role')
      .populate('courseId', 'title approvalStatus activeStatus createdBy')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Enrollment.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: items,
    pagination: paginationMeta({ page, limit, total }),
  });
});

export const getEnrollmentById = catchAsync(async (req, res) => {
  const enrollment = await Enrollment.findById(req.params.id)
    .populate('learnerId', 'name email role')
    .populate('courseId');

  if (!enrollment) throw new ApiError(404, 'Enrollment not found');

  if (req.user.role === ROLES.LEARNER) {
    const lid = enrollment.learnerId?._id
      ? enrollment.learnerId._id.toString()
      : enrollment.learnerId.toString();
    if (lid !== req.user.id) throw new ApiError(403, 'Access denied');
  }

  if (req.user.role === ROLES.INSTRUCTOR) {
    const course = enrollment.courseId;
    assertInstructorOwnsCourse(course, req.user.id);
  }

  res.status(200).json({ success: true, data: enrollment });
});

/** Learner updates chapter progress for their enrollment */
export const updateProgress = catchAsync(async (req, res) => {
  const { chapterId, status } = req.body;

  const enrollment = await Enrollment.findOne({
    _id: req.params.id,
    learnerId: req.user.id,
  });

  if (!enrollment) throw new ApiError(404, 'Enrollment not found');

  const course = await Course.findById(enrollment.courseId);
  const belongs = course?.chapters.some((cid) => cid.toString() === chapterId);
  if (!belongs) {
    throw new ApiError(400, 'Chapter does not belong to this course');
  }

  const idx = enrollment.progress.findIndex((p) => p.chapterId.toString() === chapterId);

  if (idx === -1) {
    enrollment.progress.push({
      chapterId,
      status,
    });
  } else {
    enrollment.progress[idx].status = status;
  }

  await enrollment.save();

  const updated = await Enrollment.findById(enrollment._id)
    .populate('learnerId', 'name email role')
    .populate('courseId', 'title');

  res.status(200).json({ success: true, data: updated });
});
