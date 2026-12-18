const mongoose = require('mongoose');

const PaymentSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resident', index: true },
  residentName: { type: String, required: true },
  roomNumber: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Monthly Room Rent', 'Security Deposit', 'WiFi Charges', 'Food Charges', 'Other Charges'], 
    default: 'Monthly Room Rent' 
  },
  amount: { type: Number, required: true },
  month: { type: String, default: 'November 2026' },
  paymentMethod: { 
    type: String, 
    enum: ['UPI', 'Cash', 'PhonePe', 'Google Pay', 'Paytm', 'Bank Transfer'], 
    default: 'UPI' 
  },
  status: { type: String, enum: ['Paid', 'Pending'], default: 'Paid', index: true },
  transactionId: { type: String, default: '' },
  receiptNumber: { type: String, default: '' },
  paymentDate: { type: Date, default: Date.now },
  notes: { type: String, default: '' }
}, { timestamps: true });

module.exports = mongoose.model('Payment', PaymentSchema);

