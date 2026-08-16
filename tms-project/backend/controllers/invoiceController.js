const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/invoices
const getAll = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT i.*, u.name AS customer_name, s.tracking_number
     FROM invoices i
     JOIN users u ON i.customer_id = u.id
     JOIN shipments s ON i.shipment_id = s.id
     ORDER BY i.created_at DESC`
  );
  res.json(rows);
});

// GET /api/invoices/:id
const getOne = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT i.*, u.name AS customer_name, s.tracking_number
     FROM invoices i
     JOIN users u ON i.customer_id = u.id
     JOIN shipments s ON i.shipment_id = s.id
     WHERE i.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Invoice not found.' });

  const [payments] = await pool.query('SELECT * FROM payments WHERE invoice_id = ?', [req.params.id]);
  res.json({ ...rows[0], payments });
});

// POST /api/invoices
const create = asyncHandler(async (req, res) => {
  const { shipment_id, customer_id, amount, tax, due_date } = req.body;
  if (!shipment_id || !customer_id || amount === undefined) {
    return res.status(400).json({ message: 'shipment_id, customer_id and amount are required.' });
  }
  const total = Number(amount) + Number(tax || 0);
  const [result] = await pool.query(
    `INSERT INTO invoices (shipment_id, customer_id, amount, tax, total_amount, due_date)
     VALUES (?, ?, ?, ?, ?, ?)`,
    [shipment_id, customer_id, amount, tax || 0, total, due_date || null]
  );
  const [rows] = await pool.query('SELECT * FROM invoices WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
});

// POST /api/invoices/:id/pay  -> records a payment and marks invoice paid if fully covered
const recordPayment = asyncHandler(async (req, res) => {
  const { amount, payment_method, transaction_ref } = req.body;
  if (amount === undefined) return res.status(400).json({ message: 'amount is required.' });

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    await conn.query(
      'INSERT INTO payments (invoice_id, amount, payment_method, transaction_ref) VALUES (?, ?, ?, ?)',
      [req.params.id, amount, payment_method || 'cash', transaction_ref || null]
    );

    const [[invoice]] = await conn.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    const [[{ paid_total }]] = await conn.query(
      'SELECT COALESCE(SUM(amount),0) AS paid_total FROM payments WHERE invoice_id = ?',
      [req.params.id]
    );

    if (Number(paid_total) >= Number(invoice.total_amount)) {
      await conn.query("UPDATE invoices SET status = 'paid', paid_at = NOW() WHERE id = ?", [req.params.id]);
    }

    await conn.commit();
    const [rows] = await conn.query('SELECT * FROM invoices WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

module.exports = { getAll, getOne, create, recordPayment };
