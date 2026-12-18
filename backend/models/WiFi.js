const mongoose = require('mongoose');

const FloorRouterSchema = new mongoose.Schema({
  floor: { type: String, required: true }, // e.g. "Ground Floor", "1st Floor", "2nd Floor"
  ssid: { type: String, required: true },
  password: { type: String, required: true },
  routerModel: { type: String, default: 'TP-Link Mesh AX3000' },
  status: { type: String, enum: ['Active', 'Offline'], default: 'Active' }
});

const RechargeRecordSchema = new mongoose.Schema({
  date: { type: Date, default: Date.now },
  amount: { type: Number, required: true },
  planName: { type: String, default: 'Monthly Unlimited 300 Mbps' },
  provider: { type: String, default: 'Airtel' },
  expiryDate: { type: Date, required: true },
  receiptRef: { type: String, default: '' }
});

const WiFiSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  networkName: { type: String, required: true, default: 'Sri Lakshmi PG 5G Main' },
  password: { type: String, required: true, default: 'SriLakshmi@5G' },
  provider: { type: String, required: true, default: 'Airtel Fiber' },
  monthlyPlan: { type: Number, default: 999 },
  speedMbps: { type: Number, default: 300 },
  startDate: { type: Date, default: Date.now },
  expiryDate: { type: Date, required: true },
  status: { type: String, enum: ['Active', 'Expiring Soon', 'Expired'], default: 'Active' },
  rechargeChargePerResident: { type: Number, default: 10 },
  
  // Floor-Wise Routers Mapping
  floorRouters: [FloorRouterSchema],
  
  rechargeHistory: [RechargeRecordSchema]
}, { timestamps: true });

module.exports = mongoose.model('WiFi', WiFiSchema);
