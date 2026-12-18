const express = require('express');
const router = express.Router();
const paymentController = require('../controllers/paymentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, paymentController.getPayments);
router.post('/', protect, authorize('owner', 'accountant', 'manager', 'admin', 'resident'), paymentController.addPayment);
router.put('/:id', protect, authorize('owner', 'accountant', 'admin'), paymentController.updatePayment);
router.get('/upi-intent', protect, paymentController.getUPIIntent);

module.exports = router;

