const express = require('express');
const router = express.Router();
const stockController = require('../controllers/stockController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, stockController.getStock);
router.post('/', protect, authorize('owner', 'food_manager', 'manager', 'admin'), stockController.saveStockItem);
router.delete('/:id', protect, authorize('owner', 'admin'), stockController.deleteStockItem);

module.exports = router;

