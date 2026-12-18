const mongoose = require('mongoose');

// Helper to compute next month expiry date
function calculateNextMonthlyExpiry(joiningDate) {
  const date = new Date(joiningDate);
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(originalDay, lastDay));
  return date;
}

const ResidentSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  userId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  name: { type: String, required: true },
  mobile: { type: String, required: true },
  email: { type: String, default: '' },
  age: { type: Number, default: 24 },
  gender: { type: String, default: 'Male' },
  roomId: { type: mongoose.Schema.Types.ObjectId, ref: 'Room' },
  roomNumber: { type: String, required: true },
  bedLabel: { type: String, default: 'Bed 1' },
  
  // Joining and Monthly Expiry Tracking
  joiningDate: { type: Date, default: Date.now },
  nextMonthlyExpiryDate: { 
    type: Date, 
    default: function() {
      return calculateNextMonthlyExpiry(this.joiningDate || new Date());
    }
  },
  
  monthlyRent: { type: Number, required: true, default: 7000 },
  deposit: { type: Number, required: true, default: 5000 },
  status: { 
    type: String, 
    enum: ['Active', 'Expiring Soon', 'Expired', 'Renewed', 'On Notice', 'Vacated'], 
    default: 'Active', 
    index: true 
  },
  paymentStatus: { type: String, enum: ['Paid', 'Pending'], default: 'Paid' },
  
  // 15-Day Vacate Notice Tracking
  isUnderNotice: { type: Boolean, default: false },
  noticeDate: { type: Date, default: null },
  noticeDays: { type: Number, default: 15 },
  vacateDate: { type: Date, default: null },

  emergencyContact: {
    name: { type: String, default: '' },
    relation: { type: String, default: 'Parent' },
    phone: { type: String, default: '' }
  },
  foodPreference: { type: String, enum: ['Veg', 'Non-Veg'], default: 'Non-Veg' },
  idProofNumber: { type: String, default: '' },
  notes: { type: String, default: '' }
}, { timestamps: true });

// Pre-save to auto-sync next monthly expiry
ResidentSchema.pre('save', function(next) {
  if (this.isModified('joiningDate') || !this.nextMonthlyExpiryDate) {
    this.nextMonthlyExpiryDate = calculateNextMonthlyExpiry(this.joiningDate);
  }
  next();
});

ResidentSchema.index({ pgId: 1, mobile: 1 });

module.exports = mongoose.model('Resident', ResidentSchema);
