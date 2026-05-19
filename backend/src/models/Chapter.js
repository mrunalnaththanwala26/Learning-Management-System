import mongoose from 'mongoose';

export const ATTACHMENT_KIND_VALUES = ['PDF', 'DOC', 'VIDEO', 'SCORM'];

const attachmentSchema = new mongoose.Schema(
  {
    originalName: { type: String, required: true, trim: true },
    storedFileName: { type: String, required: true },
    kind: {
      type: String,
      enum: ATTACHMENT_KIND_VALUES,
      required: true,
    },
    mimeType: { type: String, required: true },
    size: { type: Number, required: true, min: 0 },
  },
  { timestamps: true }
);

const chapterSchema = new mongoose.Schema(
  {
    title: { type: String, required: true, trim: true, maxlength: 200 },
    /** Rich text / HTML-lite description shown next to materials */
    content: { type: String, default: '', maxlength: 50000 },
    courseId: { type: mongoose.Schema.Types.ObjectId, ref: 'Course', required: true },
    attachments: [attachmentSchema],
  },
  { timestamps: true }
);

chapterSchema.index({ courseId: 1 });

export const Chapter = mongoose.model('Chapter', chapterSchema);
