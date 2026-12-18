const mongoose = require('mongoose');

const FoodStockSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  itemName: { type: String, required: true }, // e.g. "Rice", "Oil", "Dal"
  unit: { type: String, enum: ['kg', 'L', 'packets', 'cylinders', 'bags'], default: 'kg' },
  openingStock: { type: Number, default: 0 },
  purchased: { type: Number, default: 0 },
  used: { type: Number, default: 0 },
  remaining: { type: Number, default: 0 }, // calculated: opening + purchased - used
  minAlertThreshold: { type: Number, default: 5 },
  lastRestockedDate: { type: Date, default: Date.now }
}, { timestamps: true });

FoodStockSchema.pre('save', function(next) {
  this.remaining = Number(this.openingStock) + Number(this.purchased) - Number(this.used);
  next();
});

module.exports = mongoose.model('FoodStock', FoodStockSchema);

