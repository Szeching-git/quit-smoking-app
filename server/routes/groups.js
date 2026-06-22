import { Router } from 'express';
import crypto from 'crypto';
import { getDb } from '../db.js';
import { authMiddleware } from '../middleware/auth.js';

const router = Router();
router.use(authMiddleware);

function generateInviteCode() {
  const chars = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789';
  let code = '';
  for (let i = 0; i < 6; i++) {
    code += chars[crypto.randomInt(0, chars.length)];
  }
  return code;
}

// POST /api/groups — create group
router.post('/', (req, res) => {
  const { name, description } = req.body;
  if (!name || name.trim().length === 0) {
    return res.status(400).json({ error: '请输入小组名称' });
  }

  const db = getDb();
  let inviteCode;
  // Ensure unique invite code
  do {
    inviteCode = generateInviteCode();
  } while (db.prepare('SELECT id FROM groups_table WHERE invite_code = ?').get(inviteCode));

  const result = db.prepare(
    'INSERT INTO groups_table (name, invite_code, description, creator_id) VALUES (?, ?, ?, ?)'
  ).run(name.trim(), inviteCode, description || null, req.user.id);

  const groupId = result.lastInsertRowid;

  // Auto-join creator as member
  db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(groupId, req.user.id);

  const group = db.prepare('SELECT id, name, invite_code, description, creator_id, created_at FROM groups_table WHERE id = ?').get(groupId);
  res.status(201).json({ group });
});

// POST /api/groups/join — join by invite code
router.post('/join', (req, res) => {
  const { invite_code } = req.body;
  if (!invite_code) {
    return res.status(400).json({ error: '请输入邀请码' });
  }

  const db = getDb();
  const group = db.prepare('SELECT id, name FROM groups_table WHERE invite_code = ?').get(invite_code.toUpperCase());
  if (!group) {
    return res.status(404).json({ error: '邀请码无效，请检查后重试' });
  }

  // Check if already a member
  const existing = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(group.id, req.user.id);
  if (existing) {
    return res.status(409).json({ error: '你已经在该小组中了' });
  }

  db.prepare('INSERT INTO group_members (group_id, user_id) VALUES (?, ?)').run(group.id, req.user.id);
  res.json({ message: '加入成功', group_id: group.id });
});

// GET /api/groups/my — my groups
router.get('/my', (req, res) => {
  const db = getDb();
  const groups = db.prepare(`
    SELECT g.id, g.name, g.invite_code, g.description, g.created_at,
           (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
    FROM groups_table g
    JOIN group_members gm ON g.id = gm.group_id
    WHERE gm.user_id = ?
    ORDER BY g.created_at DESC
  `).all(req.user.id);
  res.json({ groups });
});

// GET /api/groups/:id — group detail with members
router.get('/:id', (req, res) => {
  const db = getDb();
  const group = db.prepare(`
    SELECT g.id, g.name, g.invite_code, g.description, g.creator_id, g.created_at,
           (SELECT COUNT(*) FROM group_members WHERE group_id = g.id) as member_count
    FROM groups_table g WHERE g.id = ?
  `).get(req.params.id);

  if (!group) {
    return res.status(404).json({ error: '小组不存在' });
  }

  // Check membership
  const member = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(req.params.id, req.user.id);
  if (!member) {
    return res.status(403).json({ error: '你不是该小组成员' });
  }

  // Get members with quit info and like counts
  const members = db.prepare(`
    SELECT u.id, u.nickname,
           qr.quit_date,
           CAST(julianday('now') - julianday(qr.quit_date) AS INTEGER) as quit_days,
           (SELECT COUNT(*) FROM likes WHERE group_id = ? AND to_user_id = u.id) as total_likes
    FROM group_members gm
    JOIN users u ON gm.user_id = u.id
    LEFT JOIN quit_records qr ON qr.user_id = u.id AND qr.is_active = 1
    WHERE gm.group_id = ?
    ORDER BY quit_days DESC
  `).all(req.params.id, req.params.id);

  res.json({ group, members });
});

// POST /api/groups/:id/like — like a member
router.post('/:id/like', (req, res) => {
  const { to_user_id } = req.body;
  if (!to_user_id) {
    return res.status(400).json({ error: '请指定要赞的成员' });
  }

  const db = getDb();

  // Check group membership for both users
  const fromMember = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(req.params.id, req.user.id);
  const toMember = db.prepare('SELECT id FROM group_members WHERE group_id = ? AND user_id = ?').get(req.params.id, to_user_id);

  if (!fromMember || !toMember) {
    return res.status(400).json({ error: '只能给同组成员点赞' });
  }

  if (req.user.id === to_user_id) {
    return res.status(400).json({ error: '不能给自己点赞' });
  }

  const today = new Date().toISOString().split('T')[0];

  // Check daily limit
  const existing = db.prepare(
    'SELECT id FROM likes WHERE group_id = ? AND from_user_id = ? AND to_user_id = ? AND like_date = ?'
  ).get(req.params.id, req.user.id, to_user_id, today);

  if (existing) {
    return res.status(409).json({ error: '今天已经给该成员点过赞了' });
  }

  db.prepare(
    'INSERT INTO likes (group_id, from_user_id, to_user_id, like_date) VALUES (?, ?, ?, ?)'
  ).run(req.params.id, req.user.id, to_user_id, today);

  res.status(201).json({ message: '点赞成功' });
});

// GET /api/groups/:id/likes — recent likes feed
router.get('/:id/likes', (req, res) => {
  const db = getDb();
  const likes = db.prepare(`
    SELECT l.id, l.from_user_id, l.to_user_id, l.created_at,
           fu.nickname as from_nickname,
           tu.nickname as to_nickname
    FROM likes l
    JOIN users fu ON l.from_user_id = fu.id
    JOIN users tu ON l.to_user_id = tu.id
    WHERE l.group_id = ?
    ORDER BY l.created_at DESC
    LIMIT 50
  `).all(req.params.id);

  res.json({ likes });
});

// DELETE /api/groups/:id/leave — leave group
router.delete('/:id/leave', (req, res) => {
  const db = getDb();
  const result = db.prepare('DELETE FROM group_members WHERE group_id = ? AND user_id = ?').run(req.params.id, req.user.id);
  if (result.changes === 0) {
    return res.status(404).json({ error: '你不在该小组中' });
  }
  res.json({ message: '已退出小组' });
});

export default router;
