const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');

// GET /api/dashboard/summary
const getSummary = asyncHandler(async (req, res) => {
  const [[{ active_trips }]] = await pool.query(
    "SELECT COUNT(*) AS active_trips FROM trips WHERE status IN ('assigned','in_progress')"
  );
  const [[{ available_vehicles }]] = await pool.query(
    "SELECT COUNT(*) AS available_vehicles FROM vehicles WHERE status = 'available'"
  );
  const [[{ delayed_deliveries }]] = await pool.query(
    "SELECT COUNT(*) AS delayed_deliveries FROM trips WHERE status = 'delayed'"
  );
  const [[{ pending_shipments }]] = await pool.query(
    "SELECT COUNT(*) AS pending_shipments FROM shipments WHERE status IN ('booked','picked_up','in_transit')"
  );
  const [[{ revenue }]] = await pool.query(
    "SELECT COALESCE(SUM(total_amount),0) AS revenue FROM invoices WHERE status = 'paid'"
  );
  const [[{ outstanding }]] = await pool.query(
    "SELECT COALESCE(SUM(total_amount),0) AS outstanding FROM invoices WHERE status IN ('pending','overdue')"
  );
  const [[{ fuel_cost }]] = await pool.query('SELECT COALESCE(SUM(cost),0) AS fuel_cost FROM fuel_logs');
  const [[{ expense_cost }]] = await pool.query('SELECT COALESCE(SUM(amount),0) AS expense_cost FROM expenses');

  res.json({
    active_trips,
    available_vehicles,
    delayed_deliveries,
    pending_shipments,
    revenue,
    outstanding,
    total_costs: Number(fuel_cost) + Number(expense_cost)
  });
});

// GET /api/reports/vehicle-utilization
const vehicleUtilization = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT v.id, v.registration_number, v.type,
            COUNT(t.id) AS total_trips,
            COALESCE(SUM(t.actual_distance_km),0) AS total_distance_km,
            COALESCE(SUM(f.cost),0) AS total_fuel_cost
     FROM vehicles v
     LEFT JOIN trips t ON t.vehicle_id = v.id AND t.status = 'completed'
     LEFT JOIN fuel_logs f ON f.vehicle_id = v.id
     GROUP BY v.id
     ORDER BY total_trips DESC`
  );
  res.json(rows);
});

// GET /api/reports/driver-performance
const driverPerformance = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT d.id, u.name AS driver_name,
            COUNT(t.id) AS total_trips,
            SUM(CASE WHEN t.status = 'completed' THEN 1 ELSE 0 END) AS completed_trips,
            SUM(CASE WHEN t.status = 'delayed' THEN 1 ELSE 0 END) AS delayed_trips,
            d.rating
     FROM drivers d
     JOIN users u ON d.user_id = u.id
     LEFT JOIN trips t ON t.driver_id = d.id
     GROUP BY d.id
     ORDER BY completed_trips DESC`
  );
  res.json(rows);
});

// GET /api/reports/fuel-consumption
const fuelConsumption = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT v.registration_number, DATE_FORMAT(f.fuel_date, '%Y-%m') AS month,
            SUM(f.liters) AS total_liters, SUM(f.cost) AS total_cost
     FROM fuel_logs f
     JOIN vehicles v ON f.vehicle_id = v.id
     GROUP BY v.registration_number, month
     ORDER BY month DESC`
  );
  res.json(rows);
});

// GET /api/reports/delivery-history
const deliveryHistory = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT s.tracking_number, s.status, s.delivered_at, u.name AS customer_name,
            s.pickup_address, s.delivery_address
     FROM shipments s
     JOIN users u ON s.customer_id = u.id
     ORDER BY s.created_at DESC
     LIMIT 500`
  );
  res.json(rows);
});

module.exports = {
  getSummary,
  vehicleUtilization,
  driverPerformance,
  fuelConsumption,
  deliveryHistory
};
