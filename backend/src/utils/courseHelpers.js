import { Course, ACTIVE_STATUS, APPROVAL_STATUS } from '../models/Course.js';
import { ROLES } from '../models/User.js';
import { ApiError } from './ApiError.js';

export async function getCourseOrThrow(id) {
  const course = await Course.findById(id);
  if (!course) throw new ApiError(404, 'Course not found');
  return course;
}

export function assertInstructorOwnsCourse(course, userId) {
  if (course.createdBy.toString() !== userId) {
    throw new ApiError(403, 'You can only manage your own courses');
  }
}

/**
 * Admin: any course. Instructor: own courses only.
 */
export async function assertAdminOrInstructorCourse(courseId, user) {
  const course = await getCourseOrThrow(courseId);
  if (user.role === ROLES.ADMIN) return course;
  if (user.role === ROLES.INSTRUCTOR) {
    assertInstructorOwnsCourse(course, user.id);
    return course;
  }
  throw new ApiError(403, 'Insufficient permissions');
}

export function learnerCanViewCourse(course) {
  return (
    course.approvalStatus === APPROVAL_STATUS.APPROVED &&
    course.activeStatus === ACTIVE_STATUS.ACTIVE
  );
}
