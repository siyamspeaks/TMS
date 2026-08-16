const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/notificationController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.getMyNotifications);
router.post('/', authorize('admin', 'dispatcher'), ctrl.create);
router.patch('/:id/read', ctrl.markAsRead);

module.exports = router;
