const mongoose = require('mongoose');

const OwnerRechargeSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  ownerId: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
  pgName: { type: String, required: true },
  residentCount: { type: Number, required: true, default: 10 },
  pricePerResident: { type: Number, required: true, default: 10 },
  totalAmount: { type: Number, required: true }, // residentCount * pricePerResident
  upiId: { type: String, default: '9398617497-2@ybl' },
  paymentMethod: { type: String, enum: ['Google Pay', 'PhonePe', 'Paytm', 'UPI QR', 'Razorpay', 'Bank Transfer'], default: 'UPI QR' },
  paymentId: { type: String, required: true }, // UTR or Gateway Transaction ID
  status: { type: String, enum: ['PENDING', 'SUCCESS', 'FAILED'], default: 'SUCCESS', index: true },
  startDate: { type: Date, default: Date.now },
  expiryDate: { type: Date, required: true },
  notes: { type: String, default: 'Owner SaaS account monthly recharge pack' }
}, { timestamps: true });

module.exports = mongoose.model('OwnerRecharge', OwnerRechargeSchema);

