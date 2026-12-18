const mongoose = require('mongoose');

const DayMenuSchema = new mongoose.Schema({
  day: { 
    type: String, 
    enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'], 
    required: true 
  },
  breakfast: { type: String, required: true },
  breakfastTiming: { type: String, default: '07:30 AM - 09:30 AM' },
  lunch: { type: String, required: true },
  lunchTiming: { type: String, default: '12:30 PM - 02:30 PM' },
  dinner: { type: String, required: true },
  dinnerTiming: { type: String, default: '07:30 PM - 10:00 PM' },
  specialNote: { type: String, default: '' },
  sundaySpecial: {
    nonVeg: { type: String, default: '' },
    veg: { type: String, default: '' }
  }
});

const WeeklyMenuSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  weekNumber: { type: String, default: 'Current' },
  isPublished: { type: Boolean, default: true },
  publishedAt: { type: Date, default: Date.now },
  days: [DayMenuSchema]
}, { timestamps: true });

WeeklyMenuSchema.index({ pgId: 1, weekNumber: 1 });

module.exports = mongoose.model('WeeklyMenu', WeeklyMenuSchema);

