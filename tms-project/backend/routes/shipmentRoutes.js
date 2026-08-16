const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/shipmentController');
const { authenticate, authorize } = require('../middleware/auth');

// Public tracking endpoint (no login needed) — mount before authenticate
router.get('/track/:trackingNumber', ctrl.trackByNumber);

router.use(authenticate);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', authorize('admin', 'dispatcher', 'customer'), ctrl.create);
router.patch('/:id/status', authorize('admin', 'dispatcher', 'driver'), ctrl.updateStatus);
router.delete('/:id', authorize('admin'), ctrl.remove);

module.exports = router;
