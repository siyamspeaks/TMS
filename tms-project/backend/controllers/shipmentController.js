const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

function generateTrackingNumber() {
  const ts = Date.now().toString().slice(-8);
  const rand = Math.floor(1000 + Math.random() * 9000);
  return `TMS${ts}${rand}`;
}

// GET /api/shipments
const getAll = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, u.name AS customer_name
     FROM shipments s JOIN users u ON s.customer_id = u.id
     ORDER BY s.created_at DESC`
  );
  res.json(rows);
});

// GET /api/shipments/:id
const getOne = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.*, u.name AS customer_name
     FROM shipments s JOIN users u ON s.customer_id = u.id
     WHERE s.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Shipment not found.' });
  res.json(rows[0]);
});

// GET /api/shipments/track/:trackingNumber  (public — customer tracking lookup)
const trackByNumber = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.tracking_number, s.status, s.pickup_address, s.delivery_address,
            s.delivered_at, t.status AS trip_status
     FROM shipments s
     LEFT JOIN trips t ON s.trip_id = t.id
     WHERE s.tracking_number = ?`,
    [req.params.trackingNumber]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'No shipment found for that tracking number.' });
  res.json(rows[0]);
});

// POST /api/shipments  -> booking
const create = asyncHandler(async (req, res) => {
  const { customer_id, trip_id, package_description, weight_kg, pickup_address, delivery_address } = req.body;
  if (!customer_id || !pickup_address || !delivery_address) {
    return res.status(400).json({ message: 'customer_id, pickup_address and delivery_address are required.' });
  }

  const trackingNumber = generateTrackingNumber();
  const [result] = await pool.query(
    `INSERT INTO shipments (trip_id, customer_id, tracking_number, package_description, weight_kg, pickup_address, delivery_address)
     VALUES (?, ?, ?, ?, ?, ?, ?)`,
    [trip_id || null, customer_id, trackingNumber, package_description || null, weight_kg || null, pickup_address, delivery_address]
  );

  const [rows] = await pool.query('SELECT * FROM shipments WHERE id = ?', [result.insertId]);
  res.status(201).json(rows[0]);
});

// PATCH /api/shipments/:id/status  -> body: { status, proof_of_delivery? }
const updateStatus = asyncHandler(async (req, res) => {
  const { status, proof_of_delivery } = req.body;
  const valid = ['booked', 'picked_up', 'in_transit', 'delivered', 'failed', 'cancelled'];
  if (!valid.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${valid.join(', ')}` });
  }

  const deliveredAtClause = status === 'delivered' ? ', delivered_at = NOW()' : '';
  const [result] = await pool.query(
    `UPDATE shipments SET status = ?, proof_of_delivery = COALESCE(?, proof_of_delivery) ${deliveredAtClause} WHERE id = ?`,
    [status, proof_of_delivery || null, req.params.id]
  );
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Shipment not found.' });

  const [rows] = await pool.query('SELECT * FROM shipments WHERE id = ?', [req.params.id]);
  res.json(rows[0]);
});

// DELETE /api/shipments/:id
const remove = asyncHandler(async (req, res) => {
  const [result] = await pool.query('DELETE FROM shipments WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Shipment not found.' });
  res.json({ message: 'Shipment deleted successfully.' });
});

module.exports = { getAll, getOne, trackByNumber, create, updateStatus, remove };
