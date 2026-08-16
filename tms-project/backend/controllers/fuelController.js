const crudFactory = require('../utils/crudFactory');

const fields = ['vehicle_id', 'trip_id', 'liters', 'cost', 'odometer_km', 'fuel_date'];

module.exports = crudFactory('fuel_logs', fields, 'fuel_date DESC');
