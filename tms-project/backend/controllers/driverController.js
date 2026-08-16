const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const crudFactory = require('../utils/crudFactory');

const fields = ['user_id', 'license_number', 'license_expiry', 'years_experience', 'availability', 'rating'];
const base = crudFactory('drivers', fields);

// Override getAll to join user info (name, email, phone) which the frontend needs
const getAll = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.*, u.name, u.email, u.phone
     FROM drivers d JOIN users u ON d.user_id = u.id
     ORDER BY d.id DESC`
  );
  res.json(rows);
});

const getOne = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.*, u.name, u.email, u.phone
     FROM drivers d JOIN users u ON d.user_id = u.id
     WHERE d.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Driver not found.' });
  res.json(rows[0]);
});

module.exports = { ...base, getAll, getOne };
