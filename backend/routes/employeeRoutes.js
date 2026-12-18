const express = require('express');
const router = express.Router();
const employeeController = require('../controllers/employeeController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, employeeController.getEmployees);
router.post('/', protect, authorize('owner', 'admin'), employeeController.addEmployee);
router.put('/:id', protect, authorize('owner', 'admin'), employeeController.updateEmployee);
router.post('/:id/pay-salary', protect, authorize('owner', 'accountant', 'admin'), employeeController.paySalary);
router.delete('/:id', protect, authorize('owner', 'admin'), employeeController.deleteEmployee);

module.exports = router;

