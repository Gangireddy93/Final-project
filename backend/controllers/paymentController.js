const Payment = require('../models/Payment');
const Resident = require('../models/Resident');
const PGProperty = require('../models/PGProperty');

// @desc    Get Payments (Filter by status, resident, month, category)
// @route   GET /api/payments
exports.getPayments = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { status, category, residentId, month, search } = req.query;

    const filter = { pgId };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (residentId) filter.residentId = residentId;
    if (month) filter.month = month;
    if (search) {
      filter.$or = [
        { residentName: { $regex: search, $options: 'i' } },
        { roomNumber: { $regex: search, $options: 'i' } },
        { transactionId: { $regex: search, $options: 'i' } }
      ];
    }

    const payments = await Payment.find(filter).sort({ paymentDate: -1, createdAt: -1 });

    // Aggregate statistics
    let totalCollected = 0;
    let totalPending = 0;
    let upiCount = 0;
    let cashCount = 0;

    payments.forEach(p => {
      if (p.status === 'Paid') {
        totalCollected += p.amount;
        if (p.paymentMethod === 'Cash') cashCount++;
        else upiCount++;
      } else {
        totalPending += p.amount;
      }
    });

    res.json({
      payments,
      stats: {
        totalCollected,
        totalPending,
        paidCount: payments.filter(p => p.status === 'Paid').length,
        pendingCount: payments.filter(p => p.status === 'Pending').length,
        upiCount,
        cashCount
      }
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch payments.', error: err.message });
  }
};

// @desc    Record / Add New Payment
// @route   POST /api/payments
exports.addPayment = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { residentId, residentName, roomNumber, category, amount, month, paymentMethod, status, transactionId, notes } = req.body;

    if (!amount || (!residentId && !residentName)) {
      return res.status(400).json({ message: 'Resident and amount are required.' });
    }

    let finalName = residentName;
    let finalRoom = roomNumber;

    if (residentId) {
      const resDoc = await Resident.findById(residentId);
      if (resDoc) {
        finalName = resDoc.name;
        finalRoom = resDoc.roomNumber;
      }
    }

    const receiptNumber = 'REC-' + Date.now().toString().slice(-6);

    const payment = new Payment({
      pgId,
      residentId,
      residentName: finalName || 'Resident',
      roomNumber: finalRoom || '101',
      category: category || 'Monthly Room Rent',
      amount: Number(amount),
      month: month || 'November 2026',
      paymentMethod: paymentMethod || 'UPI',
      status: status || 'Paid',
      transactionId: transactionId || ('UPI' + Math.floor(1000000000 + Math.random() * 9000000000)),
      receiptNumber,
      paymentDate: new Date(),
      notes: notes || ''
    });

    await payment.save();

    // If marked paid, update resident payment status
    if (residentId && status === 'Paid' && category === 'Monthly Room Rent') {
      await Resident.findByIdAndUpdate(residentId, { paymentStatus: 'Paid' });
    }

    res.status(201).json({
      message: `Payment of ₹${amount} recorded successfully!`,
      payment
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to record payment.', error: err.message });
  }
};

// @desc    Update Payment Status (e.g. mark Pending as Paid)
// @route   PUT /api/payments/:id
exports.updatePayment = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { status, paymentMethod, transactionId, notes } = req.body;

    const payment = await Payment.findOne({ _id: req.params.id, pgId });
    if (!payment) {
      return res.status(404).json({ message: 'Payment record not found.' });
    }

    if (status) payment.status = status;
    if (paymentMethod) payment.paymentMethod = paymentMethod;
    if (transactionId) payment.transactionId = transactionId;
    if (notes !== undefined) payment.notes = notes;

    if (status === 'Paid' && !payment.transactionId) {
      payment.transactionId = 'UPI' + Math.floor(1000000000 + Math.random() * 9000000000);
    }

    await payment.save();

    if (payment.residentId && payment.status === 'Paid') {
      await Resident.findByIdAndUpdate(payment.residentId, { paymentStatus: 'Paid' });
    }

    res.json({ message: 'Payment updated successfully!', payment });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update payment.', error: err.message });
  }
};

// @desc    Generate UPI Intent Deep Link & QR Data for Instant Payment
// @route   GET /api/payments/upi-intent
exports.getUPIIntent = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { amount, residentName, roomNumber } = req.query;

    const property = await PGProperty.findById(pgId);
    const upiId = 'srilakshmipg@upi'; // Standard merchant UPI VPA
    const payeeName = encodeURIComponent(property?.name || 'Sri Lakshmi PG');
    const note = encodeURIComponent(`Rent-${residentName || 'Resident'}-${roomNumber || 'Room'}`);
    const payAmount = Number(amount) || 7000;

    const upiLink = `upi://pay?pa=${upiId}&pn=${payeeName}&am=${payAmount}&cu=INR&tn=${note}`;

    res.json({
      upiId,
      payeeName: property?.name || 'Sri Lakshmi PG',
      amount: payAmount,
      upiLink,
      qrPayload: upiLink
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to generate UPI intent.', error: err.message });
  }
};

