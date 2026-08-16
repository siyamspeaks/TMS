const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/tripController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', authorize('admin', 'dispatcher'), ctrl.create);
router.patch('/:id/status', authorize('admin', 'dispatcher', 'driver'), ctrl.updateStatus);
router.delete('/:id', authorize('admin'), ctrl.remove);
router.post('/:id/location', authorize('admin', 'dispatcher', 'driver'), ctrl.addLocation);
router.get('/:id/location', ctrl.getLocation);

module.exports = router;
