const express = require('express');
const router = express.Router();
const complaintController = require('../controllers/complaintController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, complaintController.getComplaints);
router.post('/', protect, complaintController.addComplaint);
router.put('/:id', protect, authorize('owner', 'manager', 'maintenance', 'admin'), complaintController.updateComplaint);

module.exports = router;

