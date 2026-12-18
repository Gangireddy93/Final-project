const WeeklyMenu = require('../models/WeeklyMenu');

const defaultWeeklyDays = [
  {
    day: 'Monday',
    breakfast: 'Idly, Sambar, Coconut Chutney & Filter Coffee / Tea',
    lunch: 'Steamed Rice, Toor Dal, Mixed Veg Curry, Rasam & Curd',
    dinner: 'Phulka Chapati, Paneer Capsicum Curry, Steamed Rice & Dal',
    specialNote: 'Warm masala milk available post-dinner'
  },
  {
    day: 'Tuesday',
    breakfast: 'Crispy Masala Dosa, Allam Chutney, Sambar & Tea',
    lunch: 'Steamed Rice, Drumstick Sambar, Potato Fry, Papad & Curd',
    dinner: 'Vegetable Dum Biryani, Mirchi Ka Salan, Onion Raitha',
    specialNote: 'Fresh mint lemonade with lunch'
  },
  {
    day: 'Wednesday',
    breakfast: 'Hot Puri with Aloo Masala Gravy, Semiya Kheer & Tea',
    lunch: 'Jeera Rice, Palak Dal, Aloo Gobi Masala, Rasam & Curd',
    dinner: 'Soft Chapati, Shahi Paneer, Steamed Rice, Tomato Dal',
    specialNote: 'Sweet sweet corn soup in the evening'
  },
  {
    day: 'Thursday',
    breakfast: 'Rava Upma with Tomato Chutney, Medu Vada & Filter Coffee',
    lunch: 'Steamed Rice, Tomato Rasam, Cabbage Chana Dal Poriyal, Curd',
    dinner: 'South Indian Tomato Rice, Boiled Egg / Veg Cutlet, Raita, Dal',
    specialNote: 'Evening snacks: Hot Onion Pakoda'
  },
  {
    day: 'Friday',
    breakfast: 'Ghee Ven Pongal, Medu Vada, Coconut Chutney, Sambar & Tea',
    lunch: 'Steamed Rice, Mysore Sambar, Bhindi Fry, Curd & Papad',
    dinner: 'Special Chicken Curry (Non-Veg) / Paneer Butter Masala (Veg), Phulka & Ghee Rice',
    specialNote: 'Friday Special Dinner feast'
  },
  {
    day: 'Saturday',
    breakfast: 'Set Dosa with Vegetable Saagu, Chutney & Ginger Tea',
    lunch: 'Traditional South Indian Meals (Rice, Sambar, Dal, Majjiga Pulusu, Curd)',
    dinner: 'Egg Fried Rice / Veg Hakka Noodles, Manchurian Gravy, Phulka & Rice',
    specialNote: 'Weekend kick-off dinner'
  },
  {
    day: 'Sunday',
    breakfast: 'Poori Chana Masala, Kesari Bath & Hot Filter Coffee',
    lunch: 'Hyderabadi Chicken Dum Biryani (Non-Veg) / Paneer Dum Biryani (Veg), Mirchi Ka Salan, Raitha, Gulab Jamun',
    dinner: 'Light Wheat Phulka, Dal Tadka, Steamed Rice, Rasam & Fresh Curd',
    specialNote: 'Grand Sunday Feast with Non-Veg Chicken & Veg Paneer',
    sundaySpecial: {
      nonVeg: 'Hyderabadi Chicken Dum Biryani & Chicken Gravy',
      veg: 'Royal Shahi Paneer Biryani & Paneer Curry'
    }
  }
];

// @desc    Get Weekly Menu (Current or specific week)
// @route   GET /api/food/weekly-menu
exports.getWeeklyMenu = async (req, res) => {
  try {
    const pgId = req.pgId;
    let menu = await WeeklyMenu.findOne({ pgId }).sort({ createdAt: -1 });

    if (!menu) {
      // Create initial default menu for this PG
      menu = new WeeklyMenu({
        pgId,
        weekNumber: 'Current',
        isPublished: true,
        days: defaultWeeklyDays
      });
      await menu.save();
    }

    res.json({ menu });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch weekly menu.', error: err.message });
  }
};

// @desc    Update / Save Weekly Menu
// @route   PUT /api/food/weekly-menu
exports.updateWeeklyMenu = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { days, isPublished } = req.body;

    let menu = await WeeklyMenu.findOne({ pgId });
    if (!menu) {
      menu = new WeeklyMenu({
        pgId,
        days: days || defaultWeeklyDays,
        isPublished: isPublished !== undefined ? isPublished : true
      });
    } else {
      if (days) menu.days = days;
      if (isPublished !== undefined) {
        menu.isPublished = isPublished;
        if (isPublished) menu.publishedAt = new Date();
      }
    }

    await menu.save();
    res.json({
      message: isPublished ? 'Weekly menu published successfully! Visible to all residents.' : 'Menu draft saved.',
      menu
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update weekly menu.', error: err.message });
  }
};

// @desc    Reset Menu to Default Standard Menu
// @route   POST /api/food/weekly-menu/reset
exports.resetWeeklyMenu = async (req, res) => {
  try {
    const pgId = req.pgId;
    let menu = await WeeklyMenu.findOne({ pgId });
    if (!menu) {
      menu = new WeeklyMenu({ pgId, days: defaultWeeklyDays, isPublished: true });
    } else {
      menu.days = defaultWeeklyDays;
      menu.isPublished = true;
      menu.publishedAt = new Date();
    }
    await menu.save();
    res.json({ message: 'Weekly menu reset to delicious chef-curated defaults!', menu });
  } catch (err) {
    res.status(500).json({ message: 'Failed to reset weekly menu.', error: err.message });
  }
};

