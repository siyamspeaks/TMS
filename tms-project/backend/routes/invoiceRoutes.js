const express = require('express');
const router = express.Router();
const ctrl = require('../controllers/invoiceController');
const { authenticate, authorize } = require('../middleware/auth');

router.use(authenticate);
router.get('/', ctrl.getAll);
router.get('/:id', ctrl.getOne);
router.post('/', authorize('admin', 'dispatcher'), ctrl.create);
router.post('/:id/pay', authorize('admin', 'dispatcher', 'customer'), ctrl.recordPayment);

module.exports = router;
