const mongoose = require('mongoose');

const EmployeeSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, default: '' },
  role: { 
    type: String, 
    enum: ['Manager', 'Food Manager', 'Accountant', 'Security', 'Maintenance Staff'], 
    required: true 
  },
  salary: { type: Number, required: true, default: 12000 },
  status: { type: String, enum: ['Active', 'On Leave', 'Resigned'], default: 'Active' },
  joiningDate: { type: Date, default: Date.now },
  permissions: [{ type: String }],
  salaryPaidForCurrentMonth: { type: Boolean, default: false },
  lastSalaryPaymentDate: { type: Date, default: null }
}, { timestamps: true });

EmployeeSchema.index({ pgId: 1, mobile: 1 });

module.exports = mongoose.model('Employee', EmployeeSchema);

