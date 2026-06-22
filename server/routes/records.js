import { Router } from 'express';
import { getDb } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();

// All routes require auth
router.use(authMiddleware);

// GET /api/records/current — get current quit record
router.get('/current', (req, res) => {
  const db = getDb();
  const record = db.prepare(
    'SELECT id, quit_date, note, is_active, created_at FROM quit_records WHERE user_id = ? AND is_active = 1 ORDER BY created_at DESC LIMIT 1'
  ).get(req.user.id);

  if (!record) {
    return res.json({ record: null, days: 0 });
  }

  const quitDate = new Date(record.quit_date);
  const today = new Date();
  today.setHours(0, 0, 0, 0);
  const days = Math.floor((today - quitDate) / (1000 * 60 * 60 * 24));

  res.json({ record, days: Math.max(0, days) });
});

// POST /api/records/start — set quit date
router.post('/start', (req, res) => {
  const { quit_date } = req.body;
  if (!quit_date) {
    return res.status(400).json({ error: '请提供戒烟开始日期' });
  }

  const db = getDb();
  // Deactivate any existing active records
  db.prepare('UPDATE quit_records SET is_active = 0 WHERE user_id = ? AND is_active = 1').run(req.user.id);
  // Create new record
  const result = db.prepare('INSERT INTO quit_records (user_id, quit_date) VALUES (?, ?)').run(req.user.id, quit_date);

  const record = db.prepare('SELECT id, quit_date, note, is_active, created_at FROM quit_records WHERE id = ?').get(result.lastInsertRowid);
  res.status(201).json({ record });
});

// POST /api/records/relapse — record a relapse
router.post('/relapse', (req, res) => {
  const { note } = req.body;
  const db = getDb();

  const active = db.prepare('SELECT id FROM quit_records WHERE user_id = ? AND is_active = 1').get(req.user.id);
  if (!active) {
    return res.status(400).json({ error: '没有正在进行的戒烟记录' });
  }

  db.prepare('UPDATE quit_records SET is_active = 0, note = ? WHERE id = ?').run(note || null, active.id);
  res.json({ message: '已记录复吸，下次戒烟可以重新设置' });
});

// GET /api/records/history — get all past records
router.get('/history', (req, res) => {
  const db = getDb();
  const records = db.prepare(
    'SELECT id, quit_date, note, is_active, created_at FROM quit_records WHERE user_id = ? ORDER BY created_at DESC'
  ).all(req.user.id);
  res.json({ records });
});

export default router;
