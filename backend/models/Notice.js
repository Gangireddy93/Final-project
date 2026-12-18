const mongoose = require('mongoose');

const NoticeSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  title: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Sunday Special', 'Food & Mess', 'WiFi & Internet', 'Gate Timings', 'Maintenance', 'General'], 
    default: 'General' 
  },
  content: { type: String, required: true },
  priority: { type: String, enum: ['Normal', 'Important', 'Urgent'], default: 'Normal' },
  authorRole: { type: String, default: 'Owner' },
  active: { type: Boolean, default: true }
}, { timestamps: true });

module.exports = mongoose.model('Notice', NoticeSchema);

