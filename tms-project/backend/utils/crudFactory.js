const pool = require('../config/db');
const asyncHandler = require('./asyncHandler');

/**
 * Generates basic getAll / getOne / create / update / remove handlers for a table.
 * Keep this for straightforward tables; write custom controllers for anything
 * with extra business logic (see tripController.js, shipmentController.js).
 *
 * @param {string} table - table name
 * @param {string[]} fields - insertable/updatable column names (in the order used by the frontend forms)
 * @param {string} orderBy - default ORDER BY clause (defaults to "id DESC")
 */
function crudFactory(table, fields, orderBy = 'id DESC') {
  const getAll = asyncHandler(async (req, res) => {
    const [rows] = await pool.query(`SELECT * FROM ${table} ORDER BY ${orderBy}`);
    res.json(rows);
  });

  const getOne = asyncHandler(async (req, res) => {
    const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
    if (rows.length === 0) return res.status(404).json({ message: `${table} record not found.` });
    res.json(rows[0]);
  });

  const create = asyncHandler(async (req, res) => {
    const values = fields.map((f) => (req.body[f] !== undefined ? req.body[f] : null));
    const placeholders = fields.map(() => '?').join(', ');
    const [result] = await pool.query(
      `INSERT INTO ${table} (${fields.join(', ')}) VALUES (${placeholders})`,
      values
    );
    const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [result.insertId]);
    res.status(201).json(rows[0]);
  });

  const update = asyncHandler(async (req, res) => {
    const setClause = fields.map((f) => `${f} = ?`).join(', ');
    const values = fields.map((f) => (req.body[f] !== undefined ? req.body[f] : null));
    values.push(req.params.id);
    const [result] = await pool.query(`UPDATE ${table} SET ${setClause} WHERE id = ?`, values);
    if (result.affectedRows === 0) return res.status(404).json({ message: `${table} record not found.` });
    const [rows] = await pool.query(`SELECT * FROM ${table} WHERE id = ?`, [req.params.id]);
    res.json(rows[0]);
  });

  const remove = asyncHandler(async (req, res) => {
    const [result] = await pool.query(`DELETE FROM ${table} WHERE id = ?`, [req.params.id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: `${table} record not found.` });
    res.json({ message: `${table} record deleted successfully.` });
  });

  return { getAll, getOne, create, update, remove };
}

module.exports = crudFactory;
