const express = require('express');
const router = express.Router();
const attendanceController = require('../controllers/attendanceController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, attendanceController.getAttendanceByDate);
router.get('/my-today-meals', protect, attendanceController.getMyTodayMeals);
router.get('/my-history', protect, attendanceController.getMyAttendanceHistory);
router.post('/my-meal-toggle', protect, attendanceController.toggleMyMeal);
router.put('/:id', protect, authorize('owner', 'manager', 'security', 'food_manager', 'admin'), attendanceController.updateAttendanceRecord);
router.post('/bulk-update', protect, authorize('owner', 'manager', 'security', 'admin'), attendanceController.bulkUpdateAttendance);

module.exports = router;

