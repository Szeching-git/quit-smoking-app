import express from 'express';
import cors from 'cors';
import { initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import recordsRouter from './routes/records.js';
import groupsRouter from './routes/groups.js';
import healthRouter from './routes/health.js';

const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/records', recordsRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/health', healthRouter);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok' });
});

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: '服务器内部错误，请稍后重试' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
