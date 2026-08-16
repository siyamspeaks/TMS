const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/trips
const getAll = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT t.*, r.name AS route_name, r.pickup_location, r.dropoff_location,
            v.registration_number, u.name AS driver_name
     FROM trips t
     JOIN routes r ON t.route_id = r.id
     JOIN vehicles v ON t.vehicle_id = v.id
     JOIN drivers d ON t.driver_id = d.id
     JOIN users u ON d.user_id = u.id
     ORDER BY t.created_at DESC`
  );
  res.json(rows);
});

// GET /api/trips/:id
const getOne = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT t.*, r.name AS route_name, r.pickup_location, r.dropoff_location, r.distance_km,
            v.registration_number, u.name AS driver_name
     FROM trips t
     JOIN routes r ON t.route_id = r.id
     JOIN vehicles v ON t.vehicle_id = v.id
     JOIN drivers d ON t.driver_id = d.id
     JOIN users u ON d.user_id = u.id
     WHERE t.id = ?`,
    [req.params.id]
  );
  if (rows.length === 0) return res.status(404).json({ message: 'Trip not found.' });
  res.json(rows[0]);
});

// POST /api/trips  -> create + assign vehicle/driver, and flip their status
const create = asyncHandler(async (req, res) => {
  const { route_id, vehicle_id, driver_id, scheduled_start, notes } = req.body;
  if (!route_id || !vehicle_id || !driver_id) {
    return res.status(400).json({ message: 'route_id, vehicle_id and driver_id are required.' });
  }

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    const [result] = await conn.query(
      `INSERT INTO trips (route_id, vehicle_id, driver_id, status, scheduled_start, notes)
       VALUES (?, ?, ?, 'assigned', ?, ?)`,
      [route_id, vehicle_id, driver_id, scheduled_start || null, notes || null]
    );

    await conn.query("UPDATE vehicles SET status = 'in_use' WHERE id = ?", [vehicle_id]);
    await conn.query("UPDATE drivers SET availability = 'on_trip' WHERE id = ?", [driver_id]);

    const [driverRows] = await conn.query('SELECT user_id FROM drivers WHERE id = ?', [driver_id]);
    if (driverRows.length) {
      await conn.query(
        `INSERT INTO notifications (user_id, title, message, type)
         VALUES (?, 'New Trip Assigned', 'You have been assigned a new trip.', 'trip_assignment')`,
        [driverRows[0].user_id]
      );
    }

    await conn.commit();
    const [rows] = await conn.query('SELECT * FROM trips WHERE id = ?', [result.insertId]);
    res.status(201).json(rows[0]);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// PATCH /api/trips/:id/status  -> body: { status: 'in_progress' | 'completed' | 'cancelled' | 'delayed' }
const updateStatus = asyncHandler(async (req, res) => {
  const { status } = req.body;
  const valid = ['pending', 'assigned', 'in_progress', 'completed', 'cancelled', 'delayed'];
  if (!valid.includes(status)) {
    return res.status(400).json({ message: `status must be one of: ${valid.join(', ')}` });
  }

  const [tripRows] = await pool.query('SELECT * FROM trips WHERE id = ?', [req.params.id]);
  if (tripRows.length === 0) return res.status(404).json({ message: 'Trip not found.' });
  const trip = tripRows[0];

  const conn = await pool.getConnection();
  try {
    await conn.beginTransaction();

    let extraSet = '';
    const params = [status];
    if (status === 'in_progress') {
      extraSet = ', start_time = NOW()';
    } else if (status === 'completed' || status === 'cancelled') {
      extraSet = ', end_time = NOW()';
    }
    await conn.query(`UPDATE trips SET status = ? ${extraSet} WHERE id = ?`, [...params, req.params.id]);

    // Free up vehicle/driver once trip is finished
    if (status === 'completed' || status === 'cancelled') {
      await conn.query("UPDATE vehicles SET status = 'available' WHERE id = ?", [trip.vehicle_id]);
      await conn.query("UPDATE drivers SET availability = 'available' WHERE id = ?", [trip.driver_id]);
    }

    await conn.commit();
    const [rows] = await conn.query('SELECT * FROM trips WHERE id = ?', [req.params.id]);
    res.json(rows[0]);
  } catch (err) {
    await conn.rollback();
    throw err;
  } finally {
    conn.release();
  }
});

// DELETE /api/trips/:id
const remove = asyncHandler(async (req, res) => {
  const [result] = await pool.query('DELETE FROM trips WHERE id = ?', [req.params.id]);
  if (result.affectedRows === 0) return res.status(404).json({ message: 'Trip not found.' });
  res.json({ message: 'Trip deleted successfully.' });
});

// POST /api/trips/:id/location -> live GPS ping
const addLocation = asyncHandler(async (req, res) => {
  const { latitude, longitude, speed_kmph } = req.body;
  if (latitude === undefined || longitude === undefined) {
    return res.status(400).json({ message: 'latitude and longitude are required.' });
  }
  await pool.query(
    'INSERT INTO trip_locations (trip_id, latitude, longitude, speed_kmph) VALUES (?, ?, ?, ?)',
    [req.params.id, latitude, longitude, speed_kmph || null]
  );
  res.status(201).json({ message: 'Location recorded.' });
});

// GET /api/trips/:id/location -> latest known position + short trail
const getLocation = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    'SELECT * FROM trip_locations WHERE trip_id = ? ORDER BY recorded_at DESC LIMIT 20',
    [req.params.id]
  );
  res.json(rows);
});

module.exports = { getAll, getOne, create, updateStatus, remove, addLocation, getLocation };
