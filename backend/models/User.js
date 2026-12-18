const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty' },
  name: { type: String, required: true },
  email: { type: String, trim: true, lowercase: true },
  mobile: { type: String, required: true, trim: true },
  password: { type: String, required: true },
  role: { 
    type: String, 
    enum: ['owner', 'manager', 'food_manager', 'accountant', 'security', 'maintenance', 'resident', 'admin'], 
    default: 'resident' 
  },
  employeeDetails: {
    roleTitle: String,
    salary: { type: Number, default: 0 },
    permissions: [{ type: String }],
    active: { type: Boolean, default: true }
  },
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resident' },
  status: { type: String, enum: ['Active', 'Inactive'], default: 'Active' }
}, { timestamps: true });

UserSchema.index({ mobile: 1, pgId: 1 });

module.exports = mongoose.model('User', UserSchema);

