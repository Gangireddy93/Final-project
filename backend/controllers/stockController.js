const FoodStock = require('../models/FoodStock');

const defaultStockList = [
  { itemName: 'Sona Masoori Rice', unit: 'kg', openingStock: 50, purchased: 20, used: 15, remaining: 55, minAlertThreshold: 15 },
  { itemName: 'Refined Sunflower Oil', unit: 'L', openingStock: 10, purchased: 5, used: 3, remaining: 12, minAlertThreshold: 5 },
  { itemName: 'Toor Dal', unit: 'kg', openingStock: 20, purchased: 10, used: 5, remaining: 25, minAlertThreshold: 8 },
  { itemName: 'Aashirvaad Atta (Wheat)', unit: 'kg', openingStock: 30, purchased: 15, used: 10, remaining: 35, minAlertThreshold: 10 },
  { itemName: 'Commercial LPG Cylinder', unit: 'cylinders', openingStock: 3, purchased: 2, used: 1, remaining: 4, minAlertThreshold: 2 }
];

// @desc    Get All Food Stock Items
// @route   GET /api/stock
exports.getStock = async (req, res) => {
  try {
    const pgId = req.pgId;
    let items = await FoodStock.find({ pgId }).sort({ itemName: 1 });

    if (items.length === 0) {
      for (const item of defaultStockList) {
        const doc = new FoodStock({ ...item, pgId });
        await doc.save();
      }
      items = await FoodStock.find({ pgId }).sort({ itemName: 1 });
    }

    res.json({ stock: items });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch food stock.', error: err.message });
  }
};

// @desc    Add / Update Food Stock Item
// @route   POST /api/stock
exports.saveStockItem = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { id, itemName, unit, openingStock, purchased, used, minAlertThreshold } = req.body;

    if (!itemName) {
      return res.status(400).json({ message: 'Item name is required.' });
    }

    const op = Number(openingStock) || 0;
    const pur = Number(purchased) || 0;
    const us = Number(used) || 0;
    const rem = op + pur - us;

    let item;
    if (id) {
      item = await FoodStock.findOne({ _id: id, pgId });
      if (item) {
        item.itemName = itemName;
        item.unit = unit || item.unit;
        item.openingStock = op;
        item.purchased = pur;
        item.used = us;
        item.remaining = rem;
        item.minAlertThreshold = Number(minAlertThreshold) || item.minAlertThreshold;
        await item.save();
      }
    } else {
      item = new FoodStock({
        pgId,
        itemName,
        unit: unit || 'kg',
        openingStock: op,
        purchased: pur,
        used: us,
        remaining: rem,
        minAlertThreshold: Number(minAlertThreshold) || 5
      });
      await item.save();
    }

    res.json({ message: 'Stock updated successfully!', item });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save stock item.', error: err.message });
  }
};

// @desc    Delete Stock Item
// @route   DELETE /api/stock/:id
exports.deleteStockItem = async (req, res) => {
  try {
    const pgId = req.pgId;
    await FoodStock.deleteOne({ _id: req.params.id, pgId });
    res.json({ message: 'Stock item deleted.' });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete stock item.', error: err.message });
  }
};

