const DailyFoodItem = require('../models/DailyFoodItem');
const Expense = require('../models/Expense');

const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// Default seed templates for any new date
const getDefaultMealItems = (meal) => {
  if (meal === 'Breakfast') {
    return [
      { name: 'Idly Batter / Plates', category: 'Grains', quantity: 80, unit: 'pcs', pricePerUnit: 5, total: 400 },
      { name: 'Sambar (Veg & Dal)', category: 'Vegetables', quantity: 5, unit: 'L', pricePerUnit: 40, total: 200 },
      { name: 'Coconut Chutney', category: 'Vegetables', quantity: 3, unit: 'L', pricePerUnit: 50, total: 150 },
      { name: 'Milk & Tea / Coffee', category: 'Beverage', quantity: 40, unit: 'cup', pricePerUnit: 5, total: 200 }
    ];
  } else if (meal === 'Lunch') {
    return [
      { name: 'Sona Masoori Rice', category: 'Grains', quantity: 8, unit: 'kg', pricePerUnit: 60, total: 480 },
      { name: 'Toor Dal & Tadka', category: 'Grains', quantity: 4, unit: 'kg', pricePerUnit: 80, total: 320 },
      { name: 'Fresh Vegetable Curry', category: 'Vegetables', quantity: 3, unit: 'kg', pricePerUnit: 70, total: 210 },
      { name: 'Fresh Curd', category: 'Dairy', quantity: 4, unit: 'L', pricePerUnit: 40, total: 160 }
    ];
  } else {
    // Dinner
    return [
      { name: 'Wheat Phulka Chapati', category: 'Grains', quantity: 80, unit: 'pcs', pricePerUnit: 5, total: 400 },
      { name: 'Paneer Gravy Curry', category: 'Dairy', quantity: 5, unit: 'kg', pricePerUnit: 70, total: 350 },
      { name: 'Steamed Rice', category: 'Grains', quantity: 5, unit: 'kg', pricePerUnit: 60, total: 300 }
    ];
  }
};

// @desc    Get Daily Food Items & Totals for a Given Date
// @route   GET /api/food/daily
exports.getDailyFood = async (req, res) => {
  try {
    const pgId = req.pgId;
    const date = req.query.date || getTodayString();

    const meals = ['Breakfast', 'Lunch', 'Dinner'];
    const results = {};
    let dailyTotal = 0;

    for (const meal of meals) {
      let record = await DailyFoodItem.findOne({ pgId, date, meal });
      if (!record) {
        const defaultItems = getDefaultMealItems(meal);
        const mealTotal = defaultItems.reduce((sum, item) => sum + item.total, 0);
        record = new DailyFoodItem({
          pgId,
          date,
          meal,
          items: defaultItems,
          mealTotal,
          headCount: 40,
          costPerPlate: (mealTotal / 40)
        });
        await record.save();
      }
      results[meal] = record;
      dailyTotal += record.mealTotal;
    }

    res.json({
      date,
      meals: results,
      dailyTotal,
      plateCostAverage: (dailyTotal / 115).toFixed(2)
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch daily food calculation.', error: err.message });
  }
};

// @desc    Update or Add Items for a Specific Meal
// @route   POST /api/food/daily/:meal
exports.saveMealItems = async (req, res) => {
  try {
    const pgId = req.pgId;
    const meal = req.params.meal; // Breakfast, Lunch, or Dinner
    const { date, items, headCount } = req.body;
    const targetDate = date || getTodayString();

    if (!items || !Array.isArray(items)) {
      return res.status(400).json({ message: 'Items array is required.' });
    }

    // Calculate total for each item and meal total
    const sanitizedItems = items.map(item => {
      const qty = Number(item.quantity) || 0;
      const price = Number(item.pricePerUnit) || 0;
      return {
        name: item.name || 'Food Item',
        category: item.category || 'Vegetables',
        quantity: qty,
        unit: item.unit || 'kg',
        pricePerUnit: price,
        total: Number((qty * price).toFixed(2))
      };
    });

    const mealTotal = sanitizedItems.reduce((sum, item) => sum + item.total, 0);
    const count = Number(headCount) || 40;
    const costPerPlate = count > 0 ? Number((mealTotal / count).toFixed(2)) : 0;

    let record = await DailyFoodItem.findOne({ pgId, date: targetDate, meal });
    if (!record) {
      record = new DailyFoodItem({
        pgId,
        date: targetDate,
        meal,
        items: sanitizedItems,
        mealTotal,
        headCount: count,
        costPerPlate
      });
    } else {
      record.items = sanitizedItems;
      record.mealTotal = mealTotal;
      record.headCount = count;
      record.costPerPlate = costPerPlate;
    }

    await record.save();

    // Sync or update Expense table for this date's food purchase
    const allMeals = await DailyFoodItem.find({ pgId, date: targetDate });
    const fullDayFoodTotal = allMeals.reduce((sum, m) => sum + m.mealTotal, 0);

    const expenseDate = new Date(`${targetDate}T12:00:00Z`);
    let foodExpense = await Expense.findOne({
      pgId,
      category: 'Food',
      title: `Daily Food Cost - ${targetDate}`
    });

    if (foodExpense) {
      foodExpense.amount = fullDayFoodTotal;
      await foodExpense.save();
    } else {
      foodExpense = new Expense({
        pgId,
        category: 'Food',
        title: `Daily Food Cost - ${targetDate}`,
        amount: fullDayFoodTotal,
        date: expenseDate,
        paymentMethod: 'UPI',
        notes: `Auto-synced from daily meal calculations (B+L+D)`
      });
      await foodExpense.save();
    }

    res.json({
      message: `${meal} items saved successfully! Total updated to ₹${mealTotal}.`,
      record,
      fullDayFoodTotal
    });
  } catch (err) {
    console.error('Save meal items error:', err);
    res.status(500).json({ message: 'Failed to save meal items.', error: err.message });
  }
};

