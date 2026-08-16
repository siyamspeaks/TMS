const pool = require('../config/db');
const asyncHandler = require('../utils/asyncHandler');
const crudFactory = require('../utils/crudFactory');

const fields = ['vehicle_id', 'service_type', 'service_date', 'next_service_date', 'odometer_km', 'cost', 'notes'];
const base = crudFactory('vehicle_maintenance', fields);

// GET /api/maintenance/alerts -> vehicles whose next_service_date is within 14 days or overdue
const getAlerts = asyncHandler(async (req, res) => {
  const [rows] = await pool.query(
    `SELECT vm.*, v.registration_number, v.type
     FROM vehicle_maintenance vm
     JOIN vehicles v ON vm.vehicle_id = v.id
     WHERE vm.next_service_date IS NOT NULL
       AND vm.next_service_date <= DATE_ADD(CURDATE(), INTERVAL 14 DAY)
     ORDER BY vm.next_service_date ASC`
  );
  res.json(rows);
});

module.exports = { ...base, getAlerts };
