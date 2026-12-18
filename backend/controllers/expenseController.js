const Expense = require('../models/Expense');

// @desc    Get All Expenses
// @route   GET /api/expenses
exports.getExpenses = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { category, startDate, endDate, search } = req.query;

    const filter = { pgId };
    if (category) filter.category = category;
    if (startDate || endDate) {
      filter.date = {};
      if (startDate) filter.date.$gte = new Date(startDate);
      if (endDate) filter.date.$lte = new Date(new Date(endDate).setHours(23, 59, 59));
    }
    if (search) {
      filter.$or = [
        { title: { $regex: search, $options: 'i' } },
        { paidTo: { $regex: search, $options: 'i' } },
        { category: { $regex: search, $options: 'i' } }
      ];
    }

    const expenses = await Expense.find(filter).sort({ date: -1, createdAt: -1 });

    // Category breakdown
    const categoryTotals = {
      Food: 0,
      Electricity: 0,
      WiFi: 0,
      'Employee Salary': 0,
      Maintenance: 0,
      Water: 0,
      'Other Expenses': 0
    };

    let grandTotal = 0;
    expenses.forEach(e => {
      grandTotal += e.amount;
      if (categoryTotals[e.category] !== undefined) {
        categoryTotals[e.category] += e.amount;
      } else {
        categoryTotals['Other Expenses'] += e.amount;
      }
    });

    res.json({
      expenses,
      grandTotal,
      categoryTotals
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch expenses.', error: err.message });
  }
};

// @desc    Add New Expense
// @route   POST /api/expenses
exports.addExpense = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { category, title, amount, date, paymentMethod, paidTo, receiptRef, notes } = req.body;

    if (!category || !title || !amount) {
      return res.status(400).json({ message: 'Category, title and amount are required.' });
    }

    const expense = new Expense({
      pgId,
      category,
      title,
      amount: Number(amount),
      date: date ? new Date(date) : new Date(),
      paymentMethod: paymentMethod || 'UPI',
      paidTo: paidTo || '',
      receiptRef: receiptRef || '',
      notes: notes || ''
    });

    await expense.save();
    res.status(201).json({ message: 'Expense recorded successfully!', expense });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record expense.', error: err.message });
  }
};

// @desc    Update Expense
// @route   PUT /api/expenses/:id
exports.updateExpense = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { category, title, amount, date, paymentMethod, paidTo, notes } = req.body;

    const expense = await Expense.findOne({ _id: req.params.id, pgId });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    if (category) expense.category = category;
    if (title) expense.title = title;
    if (amount !== undefined) expense.amount = Number(amount);
    if (date) expense.date = new Date(date);
    if (paymentMethod) expense.paymentMethod = paymentMethod;
    if (paidTo !== undefined) expense.paidTo = paidTo;
    if (notes !== undefined) expense.notes = notes;

    await expense.save();
    res.json({ message: 'Expense updated successfully!', expense });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update expense.', error: err.message });
  }
};

// @desc    Delete Expense
// @route   DELETE /api/expenses/:id
exports.deleteExpense = async (req, res) => {
  try {
    const pgId = req.pgId;
    const expense = await Expense.findOne({ _id: req.params.id, pgId });
    if (!expense) {
      return res.status(404).json({ message: 'Expense not found.' });
    }

    await Expense.deleteOne({ _id: expense._id });
    res.json({ message: 'Expense deleted successfully.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete expense.', error: err.message });
  }
};

