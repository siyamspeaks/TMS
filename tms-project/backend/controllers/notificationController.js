const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/notifications -> only the logged-in user's notifications
const getMyNotifications = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM notifications WHERE user_id = ? ORDER BY created_at DESC',
    [req.user.id]
  );
  res.json(rows);
});

// POST /api/notifications -> admin/dispatcher sends a notification to a user
const create = asyncHandler(async (req, res) => {
  const { user_id, title, message, type } = req.body;
  const [result] = await pool.query(
    'INSERT INTO notifications (user_id, title, message, type) VALUES (?, ?, ?, ?)',
    [user_id, title, message, type || 'general']
  );
  const [rows] = await pool.query('SELECT * FROM notifications WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
});

// PATCH /api/notifications/:id/read
const markAsRead = asyncHandler(async (req, res) => {
  await pool.query('UPDATE notifications SET is_read = TRUE WHERE id = ? AND user_id = ?', [
    req.params.id,
    req.user.id
  ]);
  res.json({ message: 'Notification marked as read.' });
});

module.exports = { getMyNotifications, create, markAsRead };
