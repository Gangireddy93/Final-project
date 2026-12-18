const express = require('express');
const router = express.Router();
const ownerRechargeController = require('../controllers/ownerRechargeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/status', protect, authorize('owner', 'admin'), ownerRechargeController.getRechargeStatus);
router.post('/create-intent', protect, authorize('owner', 'admin'), ownerRechargeController.createRechargeIntent);
router.post('/verify-and-activate', protect, authorize('owner', 'admin'), ownerRechargeController.verifyAndActivateRecharge);

module.exports = router;

