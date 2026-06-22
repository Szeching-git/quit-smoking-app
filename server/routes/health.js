import { Router } from 'express';
import { getDb } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

// GET /api/health/timeline
router.get('/timeline', (req, res) => {
  const db = getDb();
  const milestones = db.prepare('SELECT id, time_label, sort_order, description, details FROM health_milestones ORDER BY sort_order').all();
  res.json({ milestones });
});

export default router;
