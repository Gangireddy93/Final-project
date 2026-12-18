const express = require('express');
const router = express.Router();
const residentController = require('../controllers/residentController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, residentController.getResidents);
router.get('/:id', protect, residentController.getResidentById);
router.post('/', protect, authorize('owner', 'manager', 'admin'), residentController.addResident);
router.put('/:id', protect, authorize('owner', 'manager', 'admin'), residentController.updateResident);
router.post('/:id/vacate-notice', protect, residentController.submitVacateNotice);
router.post('/:id/renew', protect, authorize('owner', 'manager', 'admin'), residentController.renewResident);
router.post('/:id/vacate', protect, authorize('owner', 'manager', 'admin'), residentController.vacateResident);
router.delete('/:id', protect, authorize('owner', 'admin'), residentController.deleteResident);

module.exports = router;
