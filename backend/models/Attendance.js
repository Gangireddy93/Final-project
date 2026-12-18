const mongoose = require('mongoose');

const AttendanceSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  date: { type: String, required: true, index: true }, // Format: "YYYY-MM-DD"
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resident', required: true, index: true },
  residentName: { type: String, required: true },
  roomNumber: { type: String, required: true },
  residentStatus: { 
    type: String, 
    enum: ['Present', 'Absent', 'Leave', 'Late'], 
    default: 'Present' 
  },
  checkInTime: { type: String, default: '08:00 AM' },
  leaveReason: { type: String, default: '' },
  // Meal-specific attendance
  meals: {
    breakfast: {
      eaten: { type: Boolean, default: true },
      optedOut: { type: Boolean, default: false },
      time: { type: String, default: '' }
    },
    lunch: {
      eaten: { type: Boolean, default: true },
      optedOut: { type: Boolean, default: false },
      time: { type: String, default: '' }
    },
    dinner: {
      eaten: { type: Boolean, default: true },
      optedOut: { type: Boolean, default: false },
      time: { type: String, default: '' }
    }
  }
}, { timestamps: true });

AttendanceSchema.index({ pgId: 1, date: 1, residentId: 1 }, { unique: true });

module.exports = mongoose.model('Attendance', AttendanceSchema);

