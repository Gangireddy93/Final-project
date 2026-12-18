const express = require('express');
const router = express.Router();
const foodMenuController = require('../controllers/foodMenuController');
const dailyFoodController = require('../controllers/dailyFoodController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

// Weekly Menu
router.get('/weekly-menu', protect, foodMenuController.getWeeklyMenu);
router.put('/weekly-menu', protect, authorize('owner', 'food_manager', 'manager', 'admin'), foodMenuController.updateWeeklyMenu);
router.post('/weekly-menu/reset', protect, authorize('owner', 'food_manager', 'admin'), foodMenuController.resetWeeklyMenu);

// Daily Food Calculations
router.get('/daily', protect, dailyFoodController.getDailyFood);
router.post('/daily/:meal', protect, authorize('owner', 'food_manager', 'manager', 'admin'), dailyFoodController.saveMealItems);

module.exports = router;

