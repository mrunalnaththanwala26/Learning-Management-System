import mongoose from 'mongoose';

export const APPROVAL_STATUS = {
  PENDING: 'PENDING',
  APPROVED: 'APPROVED',
};

export const ACTIVE_STATUS = {
  ACTIVE: 'ACTIVE',
  DEACTIVE: 'DEACTIVE',
};

const courseSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    description: { type: String, default: '', maxlength: 10000 },
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    approvalStatus: {
      type: String,
      enum: Object.values(APPROVAL_STATUS),
      default: APPROVAL_STATUS.PENDING,
    },
    activeStatus: {
      type: String,
      enum: Object.values(ACTIVE_STATUS),
      default: ACTIVE_STATUS.ACTIVE,
    },
    chapters: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Chapter' }],
  },
  { timestamps: true }
);

courseSchema.index({ createdBy: 1, title: 1 });

export const Course = mongoose.model('Course', courseSchema);
