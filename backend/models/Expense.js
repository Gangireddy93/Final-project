const mongoose = require('mongoose');

const ExpenseSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  category: { 
    type: String, 
    enum: ['Food', 'Electricity', 'WiFi', 'Employee Salary', 'Maintenance', 'Water', 'Other Expenses'], 
    required: true,
    index: true 
  },
  title: { type: String, required: true },
  amount: { type: Number, required: true },
  date: { type: Date, default: Date.now, index: true },
  paymentMethod: { type: String, enum: ['Cash', 'UPI', 'Bank Transfer'], default: 'UPI' },
  paidTo: { type: String, default: '' },
  receiptRef: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Expense', ExpenseSchema);

