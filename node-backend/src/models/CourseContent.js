import mongoose from 'mongoose';

const courseContentSchema = new mongoose.Schema(
  {
    courseCode: { type: String, required: true, trim: true, uppercase: true, index: true },
    title: { type: String, required: true, trim: true },
    body: { type: String, required: true },
    tags: [{ type: String, trim: true, lowercase: true }],
    source: { type: String, default: 'manual' },
  },
  { timestamps: true },
);

courseContentSchema.index({ title: 'text', body: 'text', tags: 'text', courseCode: 'text' });

export const CourseContent = mongoose.model('CourseContent', courseContentSchema);
