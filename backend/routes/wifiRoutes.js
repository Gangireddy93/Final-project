const express = require('express');
const router = express.Router();
const wifiController = require('../controllers/wifiController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, wifiController.getWiFi);
router.put('/', protect, authorize('owner', 'manager', 'admin'), wifiController.updateWiFi);
router.post('/floor-router', protect, authorize('owner', 'manager', 'admin'), wifiController.saveFloorRouter);
router.delete('/floor-router/:id', protect, authorize('owner', 'manager', 'admin'), wifiController.deleteFloorRouter);
router.post('/recharge', protect, authorize('owner', 'accountant', 'admin'), wifiController.recordRecharge);

module.exports = router;
