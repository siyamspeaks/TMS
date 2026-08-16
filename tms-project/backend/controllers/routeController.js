const crudFactory = require('../utils/crudFactory');

const fields = [
  'name', 'pickup_location', 'pickup_lat', 'pickup_lng',
  'dropoff_location', 'dropoff_lat', 'dropoff_lng',
  'distance_km', 'estimated_minutes'
];

module.exports = crudFactory('routes', fields);
