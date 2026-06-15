import cors from 'cors';
import dotenv from 'dotenv';
import express from 'express';
import mongoose from 'mongoose';
import courseContentRouter from './routes/courseContent.js';
import auditLogRouter from './routes/auditLogs.js';

dotenv.config();

const app = express();
const port = Number(process.env.PORT || 8010);
const mongoUri = process.env.MONGODB_URI || 'mongodb://127.0.0.1:27017/academic_course_planner';

app.use(cors({
  origin: [
    'http://localhost:5173',
    'http://127.0.0.1:5173',
    'http://localhost:5174',
    'http://127.0.0.1:5174',
  ],
}));
app.use(express.json({ limit: '1mb' }));

app.get('/health', (_req, res) => {
  res.json({
    status: 'healthy',
    service: 'node-mongo-backend',
    mongo: mongoose.connection.readyState === 1 ? 'connected' : 'connecting',
  });
});

app.use('/api/course-content', courseContentRouter);
app.use('/api/audit-logs', auditLogRouter);

app.use((err, _req, res, _next) => {
  const status = err.status || 500;
  res.status(status).json({ message: err.message || 'Unexpected server error' });
});

mongoose.connect(mongoUri)
  .then(() => {
    app.listen(port, () => {
      console.log(`Node Mongo API listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.error('MongoDB connection failed:', error.message);
    process.exit(1);
  });
