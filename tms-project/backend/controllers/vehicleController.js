const crudFactory = require('../utils/crudFactory');

const fields = [
  'registration_number', 'type', 'make', 'model', 'year',
  'capacity_kg', 'fuel_type', 'status', 'current_odometer_km'
];

module.exports = crudFactory('vehicles', fields);
