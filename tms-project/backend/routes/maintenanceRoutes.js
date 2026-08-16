const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/maintenanceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/alerts', ctrl.getAlerts);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', authorize('admin', 'dispatcher'), ctrl.create);
router.put('/:id', authorize('admin', 'dispatcher'), ctrl.update);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
