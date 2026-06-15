import { Router } from 'express';
import { CourseContent } from '../models/CourseContent.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const { q = '', courseCode = '' } = req.query;
    const filter = {};
    if (courseCode) filter.courseCode = String(courseCode).toUpperCase();
    if (q) filter.$text = { $search: String(q) };
    const records = await CourseContent.find(filter).sort({ updatedAt: -1 }).limit(100);
    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.get('/:id', async (req, res, next) => {
  try {
    const record = await CourseContent.findById(req.params.id);
    if (!record) return res.status(404).json({ message: 'Course content not found' });
    res.json(record);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const record = await CourseContent.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const record = await CourseContent.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });
    if (!record) return res.status(404).json({ message: 'Course content not found' });
    res.json(record);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const record = await CourseContent.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Course content not found' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
