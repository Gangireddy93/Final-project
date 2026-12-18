const mongoose = require('mongoose');

const FoodItemSchema = new mongoose.Schema({
  name: { type: String, required: true },
  category: { 
    type: String, 
    enum: ['Grains', 'Vegetables', 'Dairy', 'Meat', 'Spices & Oil', 'Fuel & LPG', 'Beverage', 'Other'], 
    default: 'Vegetables' 
  },
  quantity: { type: Number, required: true, default: 1 },
  unit: { type: String, enum: ['kg', 'L', 'packet', 'pcs', 'cup', 'bundle', 'cylinder'], default: 'kg' },
  pricePerUnit: { type: Number, required: true, default: 0 },
  total: { type: Number, required: true, default: 0 } // quantity * pricePerUnit
});

const DailyFoodItemSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  date: { type: String, required: true, index: true }, // "YYYY-MM-DD"
  meal: { type: String, enum: ['Breakfast', 'Lunch', 'Dinner'], required: true },
  items: [FoodItemSchema],
  mealTotal: { type: Number, default: 0 },
  headCount: { type: Number, default: 40 },
  costPerPlate: { type: Number, default: 0 }
}, { timestamps: true });

DailyFoodItemSchema.index({ pgId: 1, date: 1, meal: 1 }, { unique: true });

module.exports = mongoose.model('DailyFoodItem', DailyFoodItemSchema);

