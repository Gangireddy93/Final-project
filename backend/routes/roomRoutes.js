const express = require('express');
const router = express.Router();
const roomController = require('../controllers/roomController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, roomController.getRooms);
router.post('/', protect, authorize('owner', 'manager', 'admin'), roomController.addRoom);
router.put('/:id', protect, authorize('owner', 'manager', 'admin'), roomController.updateRoom);
router.delete('/:id', protect, authorize('owner', 'admin'), roomController.deleteRoom);

module.exports = router;

