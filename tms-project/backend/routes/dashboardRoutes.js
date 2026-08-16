const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/dashboardController');
const { authenticate } = require('../middleware/auth');

router.use(authenticate);
router.get('/summary', ctrl.getSummary);
router.get('/reports/vehicle-utilization', ctrl.vehicleUtilization);
router.get('/reports/driver-performance', ctrl.driverPerformance);
router.get('/reports/fuel-consumption', ctrl.fuelConsumption);
router.get('/reports/delivery-history', ctrl.deliveryHistory);

module.exports = router;
