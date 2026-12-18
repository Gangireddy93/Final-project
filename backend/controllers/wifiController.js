const WiFi = require('../models/WiFi');
const Resident = require('../models/Resident');
const Expense = require('../models/Expense');

const defaultFloorRouters = [
  { floor: 'Ground Floor', ssid: 'PG_GroundFloor_5G', password: 'Ground@WiFi2026', routerModel: 'TP-Link Archer AX55', status: 'Active' },
  { floor: '1st Floor', ssid: 'PG_1stFloor_5G', password: 'Floor1@WiFi2026', routerModel: 'Airtel Mesh MeshPod', status: 'Active' },
  { floor: '2nd Floor', ssid: 'PG_2ndFloor_5G', password: 'Floor2@WiFi2026', routerModel: 'Airtel Mesh MeshPod', status: 'Active' },
  { floor: '3rd Floor', ssid: 'PG_3rdFloor_5G', password: 'Floor3@WiFi2026', routerModel: 'TP-Link Deco E4', status: 'Active' }
];

// @desc    Get WiFi Details & Floor Routers
// @route   GET /api/wifi
exports.getWiFi = async (req, res) => {
  try {
    const pgId = req.pgId;
    let wifi = await WiFi.findOne({ pgId });

    if (!wifi) {
      const now = new Date();
      const expiry = new Date(now.getFullYear(), now.getMonth() + 1, now.getDate());
      wifi = new WiFi({
        pgId,
        networkName: 'Sri Lakshmi PG WiFi Main',
        password: 'SriLakshmi@5G',
        provider: 'Airtel Fiber',
        monthlyPlan: 999,
        speedMbps: 300,
        startDate: now,
        expiryDate: expiry,
        status: 'Active',
        rechargeChargePerResident: 10,
        floorRouters: defaultFloorRouters,
        rechargeHistory: [
          {
            date: new Date(now.getFullYear(), now.getMonth() - 1, 1),
            amount: 999,
            planName: '300 Mbps Unlimited Fiber',
            provider: 'Airtel',
            expiryDate: now
          }
        ]
      });
      await wifi.save();
    }

    if (!wifi.floorRouters || wifi.floorRouters.length === 0) {
      wifi.floorRouters = defaultFloorRouters;
      await wifi.save();
    }

    const activeResidentsCount = await Resident.countDocuments({ pgId, status: 'Active' });
    const rechargePerResident = wifi.rechargeChargePerResident || 10;
    const totalResidentRechargeCharge = activeResidentsCount * rechargePerResident;

    const diffDays = Math.ceil((new Date(wifi.expiryDate) - new Date()) / (1000 * 60 * 60 * 24));
    if (diffDays <= 0) {
      wifi.status = 'Expired';
    } else if (diffDays <= 5) {
      wifi.status = 'Expiring Soon';
    } else {
      wifi.status = 'Active';
    }
    await wifi.save();

    res.json({
      wifi,
      activeResidentsCount,
      rechargePerResident,
      totalResidentRechargeCharge,
      daysRemaining: diffDays
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch WiFi details.', error: err.message });
  }
};

// @desc    Update Main WiFi Credentials or Plan
// @route   PUT /api/wifi
exports.updateWiFi = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { networkName, password, provider, monthlyPlan, speedMbps, rechargeChargePerResident } = req.body;

    let wifi = await WiFi.findOne({ pgId });
    if (!wifi) {
      return res.status(404).json({ message: 'WiFi settings not found.' });
    }

    if (networkName) wifi.networkName = networkName;
    if (password) wifi.password = password;
    if (provider) wifi.provider = provider;
    if (monthlyPlan !== undefined) wifi.monthlyPlan = Number(monthlyPlan);
    if (speedMbps !== undefined) wifi.speedMbps = Number(speedMbps);
    if (rechargeChargePerResident !== undefined) wifi.rechargeChargePerResident = Number(rechargeChargePerResident);

    await wifi.save();
    res.json({ message: 'WiFi settings updated successfully!', wifi });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update WiFi.', error: err.message });
  }
};

// @desc    Add or Update a Floor Router
// @route   POST /api/wifi/floor-router
exports.saveFloorRouter = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { id, floor, ssid, password, routerModel } = req.body;

    if (!floor || !ssid || !password) {
      return res.status(400).json({ message: 'Floor, SSID and password are required.' });
    }

    let wifi = await WiFi.findOne({ pgId });
    if (!wifi) {
      return res.status(404).json({ message: 'WiFi settings not found.' });
    }

    if (id) {
      // Update existing
      const r = wifi.floorRouters.id(id);
      if (r) {
        r.floor = floor;
        r.ssid = ssid;
        r.password = password;
        if (routerModel) r.routerModel = routerModel;
      }
    } else {
      // Add new floor router
      wifi.floorRouters.push({
        floor,
        ssid,
        password,
        routerModel: routerModel || 'High-Gain Mesh Access Point',
        status: 'Active'
      });
    }

    await wifi.save();
    res.json({ message: `Floor router for ${floor} saved successfully!`, wifi });
  } catch (err) {
    res.status(500).json({ message: 'Failed to save floor router.', error: err.message });
  }
};

// @desc    Delete Floor Router
// @route   DELETE /api/wifi/floor-router/:id
exports.deleteFloorRouter = async (req, res) => {
  try {
    const pgId = req.pgId;
    let wifi = await WiFi.findOne({ pgId });
    if (!wifi) {
      return res.status(404).json({ message: 'WiFi settings not found.' });
    }

    wifi.floorRouters = wifi.floorRouters.filter(r => r._id.toString() !== req.params.id);
    await wifi.save();

    res.json({ message: 'Floor router deleted.', wifi });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete floor router.', error: err.message });
  }
};

// @desc    Record New WiFi Recharge (Logs into Expense!)
// @route   POST /api/wifi/recharge
exports.recordRecharge = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { amount, planName, provider, validityDays } = req.body;

    let wifi = await WiFi.findOne({ pgId });
    if (!wifi) {
      return res.status(404).json({ message: 'WiFi settings not found.' });
    }

    const rechargeAmount = Number(amount) || wifi.monthlyPlan || 999;
    const days = Number(validityDays) || 30;
    const newExpiry = new Date(Date.now() + days * 24 * 60 * 60 * 1000);

    wifi.startDate = new Date();
    wifi.expiryDate = newExpiry;
    wifi.status = 'Active';
    wifi.rechargeHistory.unshift({
      date: new Date(),
      amount: rechargeAmount,
      planName: planName || `${wifi.speedMbps} Mbps Commercial Fiber`,
      provider: provider || wifi.provider,
      expiryDate: newExpiry
    });

    await wifi.save();

    const expense = new Expense({
      pgId,
      category: 'WiFi',
      title: `WiFi Broadband Renewal - ${wifi.provider}`,
      amount: rechargeAmount,
      date: new Date(),
      paymentMethod: 'UPI',
      notes: `Recharge for ${days} days validity (Expires: ${newExpiry.toISOString().split('T')[0]})`
    });
    await expense.save();

    res.json({
      message: `WiFi recharged for ₹${rechargeAmount}. New expiry: ${newExpiry.toDateString()}`,
      wifi,
      expense
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record WiFi recharge.', error: err.message });
  }
};
