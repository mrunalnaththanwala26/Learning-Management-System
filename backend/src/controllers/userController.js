import { User, ROLES } from '../models/User.js';
import { sendInviteSetPasswordEmail } from '../services/passwordInvite.service.js';
import { ApiError } from '../utils/ApiError.js';
import { catchAsync } from '../utils/catchAsync.js';
import { getPaginationQuery, paginationMeta } from '../utils/pagination.js';

/**
 * Admin-only user listing with pagination & optional role filter.
 */
export const listUsers = catchAsync(async (req, res) => {
  const q = req.validatedQuery || req.query;
  const { page, limit, skip } = getPaginationQuery(q);

  const filter = {};
  if (req.user.role === ROLES.INSTRUCTOR) {
    /** Instructors may only browse learners (for enrollment / reporting). */
    filter.role = ROLES.LEARNER;
  } else if (q.role) {
    filter.role = q.role;
  }
  const [items, total] = await Promise.all([
    User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit).lean(),
    User.countDocuments(filter),
  ]);

  res.status(200).json({
    success: true,
    data: items,
    pagination: paginationMeta({ page, limit, total }),
  });
});

/**
 * Admin creates Instructor or Learner accounts only (no self-service signup).
 * Omit `password` to email a secure link so the user can set their own password.
 */
export const createUser = catchAsync(async (req, res) => {
  const { name, email, role } = req.body;
  const password = typeof req.body.password === 'string' ? req.body.password.trim() : '';

  const exists = await User.findOne({ email });
  if (exists) {
    throw new ApiError(409, 'Email already registered');
  }

  const payload = { name, email, role };
  if (password.length >= 8) {
    payload.password = password;
  }

  const user = await User.create(payload);

  if (!payload.password) {
    try {
      await sendInviteSetPasswordEmail(user);
    } catch (err) {
      await User.deleteOne({ _id: user._id });
      throw new ApiError(502, err.message || 'Could not send invitation email');
    }
  }

  const fresh = await User.findById(user._id);

  res.status(201).json({
    success: true,
    data: fresh,
    ...(payload.password
      ? {}
      : { message: 'Invitation email sent with a link to set password.' }),
  });
});

export const getUserById = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');
  res.status(200).json({ success: true, data: user });
});

export const updateUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const updates = { ...req.body };

  const user = await User.findById(id).select('+password');
  if (!user) throw new ApiError(404, 'User not found');

  if (updates.role === ROLES.ADMIN) {
    throw new ApiError(400, 'Promoting users to ADMIN is not allowed via API');
  }

  if (updates.password === '' || updates.password == null) {
    delete updates.password;
  }

  Object.assign(user, updates);
  await user.save();

  const fresh = await User.findById(id);
  res.status(200).json({ success: true, data: fresh });
});

export const deleteUser = catchAsync(async (req, res) => {
  const { id } = req.params;
  const user = await User.findById(id);
  if (!user) throw new ApiError(404, 'User not found');

  if (user.role === ROLES.ADMIN) {
    throw new ApiError(400, 'Deleting ADMIN accounts is not allowed');
  }

  await User.deleteOne({ _id: id });
  res.status(204).send();
});
