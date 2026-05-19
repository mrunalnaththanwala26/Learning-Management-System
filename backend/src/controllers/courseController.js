import { ACTIVE_STATUS, APPROVAL_STATUS, Course } from '../models/Course.js';
import { Chapter } from '../models/Chapter.js';
import { Enrollment } from '../models/Enrollment.js';
import { User, ROLES } from '../models/User.js';
import {
  assertInstructorOwnsCourse,
  getCourseOrThrow,
  learnerCanViewCourse,
} from '../utils/courseHelpers.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { getPaginationQuery, paginationMeta } from '../utils/pagination.js';

export const listCourses = catchAsync(async (req, res) => {
  const q = req.validatedQuery || req.query;
  const { page, limit, skip } = getPaginationQuery(q);
  const filter = {};

  if (req.user.role === ROLES.ADMIN) {
    if (q.approvalStatus) filter.approvalStatus = q.approvalStatus;
    if (q.activeStatus) filter.activeStatus = q.activeStatus;
  } else if (req.user.role === ROLES.INSTRUCTOR) {
    filter.createdBy = req.user.id;
  } else if (req.user.role === ROLES.LEARNER) {
    const enrollments = await Enrollment.find({ learnerId: req.user.id }).select('courseId').lean();
    const ids = enrollments.map((e) => e.courseId);
    filter._id = { $in: ids };
    filter.approvalStatus = APPROVAL_STATUS.APPROVED;
    filter.activeStatus = ACTIVE_STATUS.ACTIVE;
  }

  const [items, total] = await Promise.all([
    Course.find(filter)
      .populate('createdBy', 'name email role')
      .sort({ updatedAt: -1 })
      .skip(skip)
      .limit(limit)
      .lean(),
    Course.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: items,
    pagination: paginationMeta({ page, limit, total }),
  });
});

export const createCourse = catchAsync(async (req, res) => {
  let payload = { ...req.body };

  if (req.user.role === ROLES.INSTRUCTOR) {
    payload.createdBy = req.user.id;
    payload.approvalStatus = APPROVAL_STATUS.PENDING;
    payload.activeStatus = ACTIVE_STATUS.ACTIVE;
  } else if (req.user.role === ROLES.ADMIN) {
    const instructorId = payload.createdBy;
    if (!instructorId) {
      throw new ApiError(400, 'Admin must specify createdBy (Instructor user id)');
    }
    const instructor = await User.findById(instructorId);
    if (!instructor || instructor.role !== ROLES.INSTRUCTOR) {
      throw new ApiError(400, 'createdBy must reference an existing INSTRUCTOR account');
    }
    payload.createdBy = instructorId;
    payload.approvalStatus = payload.approvalStatus ?? APPROVAL_STATUS.APPROVED;
    payload.activeStatus = payload.activeStatus ?? ACTIVE_STATUS.ACTIVE;
  }

  const course = await Course.create(payload);
  const populated = await Course.findById(course._id).populate('createdBy', 'name email role');
  res.status(201).json({ success: true, data: populated });
});

export const getCourseById = catchAsync(async (req, res) => {
  const course = await Course.findById(req.params.id).populate('createdBy', 'name email role');

  if (!course) throw new ApiError(404, 'Course not found');

  if (req.user.role === ROLES.LEARNER) {
    const enrolled = await Enrollment.exists({
      learnerId: req.user.id,
      courseId: course._id,
    });
    if (!enrolled || !learnerCanViewCourse(course)) {
      throw new ApiError(403, 'You do not have access to this course');
    }
  } else if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  res.status(200).json({ success: true, data: course });
});

export const updateCourse = catchAsync(async (req, res) => {
  const course = await getCourseOrThrow(req.params.id);

  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
    delete req.body.approvalStatus;
    delete req.body.activeStatus;
  }

  Object.assign(course, req.body);
  await course.save();

  const updated = await Course.findById(course._id).populate('createdBy', 'name email role');
  res.status(200).json({ success: true, data: updated });
});

export const deleteCourse = catchAsync(async (req, res) => {
  const course = await getCourseOrThrow(req.params.id);

  if (req.user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, req.user.id);
  }

  await Chapter.deleteMany({ courseId: course._id });
  await Enrollment.deleteMany({ courseId: course._id });
  await Course.deleteOne({ _id: course._id });

  res.status(204).send();
});

/** Admin approves instructor-submitted courses */
export const approveCourse = catchAsync(async (req, res) => {
  const course = await getCourseOrThrow(req.params.id);
  course.approvalStatus = APPROVAL_STATUS.APPROVED;
  await course.save();
  const updated = await Course.findById(course._id).populate('createdBy', 'name email role');
  res.status(200).json({ success: true, data: updated });
});

/** Admin toggles visibility */
export const setActiveStatus = catchAsync(async (req, res) => {
  const course = await getCourseOrThrow(req.params.id);
  course.activeStatus = req.body.activeStatus;
  await course.save();
  const updated = await Course.findById(course._id).populate('createdBy', 'name email role');
  res.status(200).json({ success: true, data: updated });
});
