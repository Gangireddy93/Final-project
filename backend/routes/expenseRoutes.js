const express = require('express');
const router = express.Router();
const expenseController = require('../controllers/expenseController');
const { protect } = require('../middleware/authMiddleware');
const { authorize } = require('../middleware/roleMiddleware');

router.get('/', protect, expenseController.getExpenses);
router.post('/', protect, authorize('owner', 'accountant', 'admin'), expenseController.addExpense);
router.put('/:id', protect, authorize('owner', 'accountant', 'admin'), expenseController.updateExpense);
router.delete('/:id', protect, authorize('owner', 'admin'), expenseController.deleteExpense);

module.exports = router;

