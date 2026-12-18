const mongoose = require('mongoose');

const PGPropertySchema = new mongoose.Schema({
  name: { type: String, required: true },
  ownerName: { type: String, required: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  email: { type: String, required: true },
  mobile: { type: String, required: true },
  address: { type: String, required: true },
  city: { type: String, default: 'Bengaluru' },
  gateCurfew: { type: String, default: '10:30 PM' },
  defaultRent: { type: Number, default: 7000 },
  defaultDeposit: { type: Number, default: 5000 },
  active: { type: Boolean, default: true },
  
  // Owner SaaS Platform Recharge Subscription (₹10/resident to 9398617497-2@ybl)
  rechargeStatus: { 
    type: String, 
    enum: ['ACTIVE', 'EXPIRING_SOON', 'EXPIRED'], 
    default: 'ACTIVE' 
  },
  rechargeUpiId: { type: String, default: '9398617497-2@ybl' },
  pricePerResident: { type: Number, default: 10 },
  subscribedResidentsCount: { type: Number, default: 40 },
  rechargeStartDate: { type: Date, default: Date.now },
  rechargeExpiryDate: { 
    type: Date, 
    default: () => new Date(Date.now() + 30 * 24 * 60 * 60 * 1000) // 30 days active
  },
  lastRechargeAmount: { type: Number, default: 400 },
  lastRechargeUtr: { type: String, default: 'INIT_RECHARGE_2026' }
}, { timestamps: true });

module.exports = mongoose.model('PGProperty', PGPropertySchema);
