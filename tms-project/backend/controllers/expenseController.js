const crudFactory = require('../utils/crudFactory');

const fields = ['trip_id', 'vehicle_id', 'type', 'amount', 'expense_date', 'description'];

module.exports = crudFactory('expenses', fields, 'expense_date DESC');
