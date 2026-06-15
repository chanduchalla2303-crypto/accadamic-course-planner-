import { Router } from 'express';
import { AuditLog } from '../models/AuditLog.js';

const router = Router();

router.get('/', async (req, res, next) => {
  try {
    const records = await AuditLog.find().sort({ createdAt: -1 }).limit(200);
    res.json(records);
  } catch (error) {
    next(error);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const record = await AuditLog.create(req.body);
    res.status(201).json(record);
  } catch (error) {
    next(error);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const record = await AuditLog.findByIdAndDelete(req.params.id);
    if (!record) return res.status(404).json({ message: 'Audit log not found' });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
});

export default router;
