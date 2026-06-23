import express from 'express';
import cors from 'cors';
import { existsSync } from 'fs';
import { resolve, dirname } from 'path';
import { fileURLToPath } from 'url';
import { initDatabase } from './db.js';
import authRoutes from './routes/auth.js';
import recordsRouter from './routes/records.js';
import groupsRouter from './routes/groups.js';
import healthRouter from './routes/health.js';

const __dirname = dirname(fileURLToPath(import.meta.url));
const app = express();
const PORT = process.env.PORT || 3001;

app.use(cors());
app.use(express.json());

// Initialize database
initDatabase();

// Health check (must be before auth-protected routes)
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', time: new Date().toISOString() });
});

// API Routes (auth-protected)
app.use('/api/auth', authRoutes);
app.use('/api/records', recordsRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/health', healthRouter);

// Serve built frontend static files in production
const clientDist = resolve(__dirname, '..', 'client', 'dist');
if (existsSync(clientDist)) {
  app.use(express.static(clientDist));
  // Catch-all: serve index.html for any non-API route (React Router handles the rest)
  app.get('*', (req, res) => {
    if (!req.path.startsWith('/api')) {
      res.sendFile(resolve(clientDist, 'index.html'));
    }
  });
} else {
  // Development mode hint
  app.get('/', (req, res) => {
    res.send(`
      <html><body style="font-family:sans-serif;text-align:center;padding:40px;">
        <h1>🚬 戒烟吧</h1>
        <p>后端 API 服务运行中 ✅</p>
        <p>前端开发服务器请访问 <a href="http://localhost:5173">http://localhost:5173</a></p>
        <hr>
        <p style="color:gray;font-size:14px;">提示：运行 <code>cd client && npm run build</code> 构建前端后，可直接通过此地址访问完整应用</p>
      </body></html>
    `);
  });
}

// Global error handling middleware
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({ error: '服务器内部错误，请稍后重试' });
});

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
