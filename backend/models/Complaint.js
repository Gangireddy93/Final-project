const mongoose = require('mongoose');

const ComplaintSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resident' },
  residentName: { type: String, required: true },
  roomNumber: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['WiFi', 'Electricity', 'Water', 'Food', 'Cleaning', 'Room Maintenance', 'Other'], 
    required: true 
  },
  priority: { type: String, enum: ['Low', 'Medium', 'High'], default: 'Medium' },
  title: { type: String, required: true },
  description: { type: String, required: true },
  status: { type: String, enum: ['Pending', 'Processing', 'Completed'], default: 'Pending', index: true },
  assignedEmployee: { type: String, default: 'Unassigned' },
  assignedEmployeeId: { type: mongoose.Schema.Types.ObjectId, ref: 'Employee' },
  resolutionNotes: { type: String, default: '' },
  resolvedAt: { type: Date, default: null }
}, { timestamps: true });

module.exports = mongoose.model('Complaint', ComplaintSchema);

