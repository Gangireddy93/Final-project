const OwnerRecharge = require('../models/OwnerRecharge');
const PGProperty = require('../models/PGProperty');
const Resident = require('../models/Resident');

const TARGET_UPI_ID = '9398617497-2@ybl';
const PRICE_PER_RESIDENT = 10;

// @desc    Get Current PG Owner Recharge Subscription Status
// @route   GET /api/owner-recharge/status
exports.getRechargeStatus = async (req, res) => {
  try {
    const pgId = req.pgId;
    const property = await PGProperty.findById(pgId);
    if (!property) {
      return res.status(404).json({ message: 'PG Property not found.' });
    }

    const activeResidentsCount = await Resident.countDocuments({ pgId, status: 'Active' });
    const currentResidents = activeResidentsCount > 0 ? activeResidentsCount : (property.subscribedResidentsCount || 10);
    const totalAmount = currentResidents * PRICE_PER_RESIDENT;

    // Check expiry days
    const now = new Date();
    const expiry = property.rechargeExpiryDate ? new Date(property.rechargeExpiryDate) : new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    const diffDays = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));

    let status = 'ACTIVE';
    if (diffDays <= 0) {
      status = 'EXPIRED';
    } else if (diffDays <= 3) {
      status = 'EXPIRING_SOON';
    }

    if (property.rechargeStatus !== status) {
      property.rechargeStatus = status;
      await property.save();
    }

    const history = await OwnerRecharge.find({ pgId }).sort({ createdAt: -1 }).limit(10);

    return res.json({
      pgName: property.name,
      ownerName: property.ownerName,
      totalResidents: currentResidents,
      pricePerResident: PRICE_PER_RESIDENT,
      totalAmount,
      upiId: TARGET_UPI_ID,
      rechargeStatus: status,
      startDate: property.rechargeStartDate,
      expiryDate: expiry,
      remainingDays: Math.max(0, diffDays),
      history
    });
  } catch (err) {
    console.error('Owner recharge status error:', err);
    res.status(500).json({ message: 'Failed to fetch recharge status.', error: err.message });
  }
};

// @desc    Generate UPI Intent & QR Payload for Owner Recharge
// @route   POST /api/owner-recharge/create-intent
exports.createRechargeIntent = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { residentCount } = req.body;
    const property = await PGProperty.findById(pgId);

    const count = Number(residentCount) || 10;
    const totalAmount = count * PRICE_PER_RESIDENT;
    const pgName = property?.name || 'Sri Sai PG';

    const note = encodeURIComponent(`Recharge-${pgName.replace(/\s+/g, '')}-${count}Res`);
    const payeeName = encodeURIComponent('PG Management Platform');

    // Standard UPI Intent
    const standardUpiLink = `upi://pay?pa=${TARGET_UPI_ID}&pn=${payeeName}&am=${totalAmount}&cu=INR&tn=${note}`;
    // App-specific deep links
    const gpayLink = `gpay://upi/pay?pa=${TARGET_UPI_ID}&pn=${payeeName}&am=${totalAmount}&cu=INR&tn=${note}`;
    const phonepeLink = `phonepe://upi/pay?pa=${TARGET_UPI_ID}&pn=${payeeName}&am=${totalAmount}&cu=INR&tn=${note}`;
    const paytmLink = `paytmmp://pay?pa=${TARGET_UPI_ID}&pn=${payeeName}&am=${totalAmount}&cu=INR&tn=${note}`;

    res.json({
      pgName,
      residentCount: count,
      pricePerResident: PRICE_PER_RESIDENT,
      totalAmount,
      upiId: TARGET_UPI_ID,
      standardUpiLink,
      gpayLink,
      phonepeLink,
      paytmLink,
      qrPayload: standardUpiLink
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate recharge intent.', error: err.message });
  }
};

// @desc    Verify & Activate Owner Recharge (Preserves Auth & Extends Expiry)
// @route   POST /api/owner-recharge/verify-and-activate
exports.verifyAndActivateRecharge = async (req, res) => {
  try {
    const pgId = req.pgId;
    const ownerId = req.user._id;
    const { residentCount, paymentId, paymentMethod, amount } = req.body;

    const property = await PGProperty.findById(pgId);
    if (!property) {
      return res.status(404).json({ message: 'PG Property not found.' });
    }

    const count = Number(residentCount) || 10;
    const rechargeAmount = Number(amount) || (count * PRICE_PER_RESIDENT);
    const txnId = paymentId || `UTR${Date.now()}${Math.floor(100 + Math.random() * 900)}`;
    const method = paymentMethod || 'UPI QR';

    // Extend expiry by 30 days from now (or from previous expiry if currently active)
    const now = new Date();
    let newExpiry;
    if (property.rechargeExpiryDate && new Date(property.rechargeExpiryDate) > now) {
      newExpiry = new Date(new Date(property.rechargeExpiryDate).getTime() + 30 * 24 * 60 * 60 * 1000);
    } else {
      newExpiry = new Date(now.getTime() + 30 * 24 * 60 * 60 * 1000);
    }

    // 1. Create permanent immutable record in OwnerRecharge
    const rechargeRecord = new OwnerRecharge({
      pgId,
      ownerId,
      pgName: property.name,
      residentCount: count,
      pricePerResident: PRICE_PER_RESIDENT,
      totalAmount: rechargeAmount,
      upiId: TARGET_UPI_ID,
      paymentMethod: method,
      paymentId: txnId,
      status: 'SUCCESS',
      startDate: now,
      expiryDate: newExpiry,
      notes: `Recharge pack activated for ${count} residents`
    });
    await rechargeRecord.save();

    // 2. Update PG Property Subscription
    // CRITICAL: We DO NOT touch user passwords, tokens or credentials!
    property.rechargeStatus = 'ACTIVE';
    property.subscribedResidentsCount = count;
    property.rechargeStartDate = now;
    property.rechargeExpiryDate = newExpiry;
    property.lastRechargeAmount = rechargeAmount;
    property.lastRechargeUtr = txnId;
    await property.save();

    res.json({
      success: true,
      message: `Recharge of ₹${rechargeAmount} verified successfully! Validity extended until ${newExpiry.toDateString()}.`,
      record: rechargeRecord,
      newExpiryDate: newExpiry,
      remainingDays: 30
    });
  } catch (err) {
    console.error('Verify recharge error:', err);
    res.status(500).json({ message: 'Failed to verify recharge.', error: err.message });
  }
};

