const Resident = require('../models/Resident');
const Room = require('../models/Room');
const User = require('../models/User');
const Payment = require('../models/Payment');
const Attendance = require('../models/Attendance');
const bcrypt = require('bcryptjs');

// Helper to calculate exact next monthly expiry
function calculateNextMonthlyExpiry(joiningDate) {
  const date = new Date(joiningDate);
  const originalDay = date.getDate();
  date.setDate(1);
  date.setMonth(date.getMonth() + 1);
  const lastDay = new Date(date.getFullYear(), date.getMonth() + 1, 0).getDate();
  date.setDate(Math.min(originalDay, lastDay));
  return date;
}

// Helper to refresh room occupancy
const recalculateRoomBeds = async (pgId, roomId) => {
  const room = await Room.findOne({ _id: roomId, pgId });
  if (!room) return;

  const residents = await Resident.find({ pgId, roomId, status: { $in: ['Active', 'Expiring Soon', 'On Notice'] } });
  const occupiedCount = residents.length;
  room.occupiedBeds = occupiedCount;
  room.availableBeds = Math.max(0, room.capacity - occupiedCount);

  // Sync beds array
  room.beds.forEach((bed, idx) => {
    const assignedResident = residents[idx];
    if (assignedResident) {
      bed.status = 'occupied';
      bed.residentId = assignedResident._id;
      bed.residentName = assignedResident.name;
    } else {
      bed.status = 'available';
      bed.residentId = null;
      bed.residentName = '';
    }
  });

  if (room.status !== 'maintenance') {
    if (room.availableBeds === 0) room.status = 'full';
    else if (occupiedCount === 0) room.status = 'available';
    else room.status = 'partially_occupied';
  }

  await room.save();
};

// @desc    Get All Residents with Next Monthly Expiry & Remaining Days
// @route   GET /api/residents
exports.getResidents = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { status, search, roomNumber } = req.query;

    const filter = { pgId };
    if (status && status !== 'all') filter.status = status;
    if (roomNumber) filter.roomNumber = roomNumber;
    if (search) {
      filter.$or = [
        { name: { $regex: search, $options: 'i' } },
        { mobile: { $regex: search, $options: 'i' } },
        { roomNumber: { $regex: search, $options: 'i' } }
      ];
    }

    const residents = await Resident.find(filter).sort({ roomNumber: 1, name: 1 });

    const now = new Date();
    // Compute remaining days and dynamic status
    const enhancedResidents = residents.map(r => {
      const obj = r.toObject();
      const expiry = r.nextMonthlyExpiryDate ? new Date(r.nextMonthlyExpiryDate) : calculateNextMonthlyExpiry(r.joiningDate);
      const remainingDays = Math.ceil((expiry - now) / (1000 * 60 * 60 * 24));
      obj.nextMonthlyExpiryDate = expiry;
      obj.remainingDays = remainingDays;

      if (r.status !== 'Vacated' && r.status !== 'On Notice') {
        if (remainingDays <= 0) obj.status = 'Expired';
        else if (remainingDays <= 3) obj.status = 'Expiring Soon';
        else obj.status = 'Active';
      }

      return obj;
    });

    res.json({ residents: enhancedResidents });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch residents.', error: err.message });
  }
};

// @desc    Get Single Resident Details with Payment & Attendance History
// @route   GET /api/residents/:id
exports.getResidentById = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    const now = new Date();
    const expiry = resident.nextMonthlyExpiryDate || calculateNextMonthlyExpiry(resident.joiningDate);
    const remainingDays = Math.ceil((new Date(expiry) - now) / (1000 * 60 * 60 * 24));

    const payments = await Payment.find({ pgId, residentId: resident._id }).sort({ paymentDate: -1 });
    const attendance = await Attendance.find({ pgId, residentId: resident._id }).sort({ date: -1 }).limit(30);

    const enhanced = resident.toObject();
    enhanced.remainingDays = remainingDays;

    res.json({
      resident: enhanced,
      payments,
      attendance
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch resident details.', error: err.message });
  }
};

// @desc    Add New Resident
// @route   POST /api/residents
exports.addResident = async (req, res) => {
  try {
    const pgId = req.pgId;
    const {
      name,
      mobile,
      email,
      age,
      gender,
      roomNumber,
      bedLabel,
      joiningDate,
      monthlyRent,
      deposit,
      foodPreference,
      emergencyName,
      emergencyPhone,
      emergencyRelation,
      idProofNumber,
      password
    } = req.body;

    if (!name || !mobile || !roomNumber) {
      return res.status(400).json({ message: 'Name, mobile and room number are required.' });
    }

    const room = await Room.findOne({ pgId, roomNumber });
    if (!room) {
      return res.status(400).json({ message: `Room ${roomNumber} does not exist.` });
    }

    if (room.availableBeds <= 0 && room.status === 'full') {
      return res.status(400).json({ message: `Room ${roomNumber} is full. No available beds.` });
    }

    const joinD = joiningDate ? new Date(joiningDate) : new Date();
    const nextExpiry = calculateNextMonthlyExpiry(joinD);

    const resident = new Resident({
      pgId,
      name,
      mobile,
      email: email || '',
      age: Number(age) || 24,
      gender: gender || 'Male',
      roomId: room._id,
      roomNumber,
      bedLabel: bedLabel || `Bed ${room.occupiedBeds + 1}`,
      joiningDate: joinD,
      nextMonthlyExpiryDate: nextExpiry,
      monthlyRent: Number(monthlyRent) || room.monthlyRentPerBed || 7000,
      deposit: Number(deposit) || 5000,
      status: 'Active',
      foodPreference: foodPreference || 'Non-Veg',
      emergencyContact: {
        name: emergencyName || '',
        phone: emergencyPhone || '',
        relation: emergencyRelation || 'Parent'
      },
      idProofNumber: idProofNumber || ''
    });

    await resident.save();

    // Create user login account for resident
    const rawPass = password || (mobile.slice(-4) + '123');
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(rawPass, salt);

    let user = await User.findOne({ mobile });
    if (!user) {
      user = new User({
        pgId,
        name,
        email: email || `${mobile}@pgresident.local`,
        mobile,
        password: hashedPassword,
        role: 'resident',
        residentId: resident._id
      });
      await user.save();
    } else {
      user.role = 'resident';
      user.residentId = resident._id;
      user.pgId = pgId;
      await user.save();
    }

    resident.userId = user._id;
    await resident.save();

    await recalculateRoomBeds(pgId, room._id);

    res.status(201).json({
      message: `Resident ${name} onboarded! Joining: ${joinD.toLocaleDateString()}, Monthly Expiry: ${nextExpiry.toLocaleDateString()}.`,
      resident,
      temporaryPassword: rawPass
    });
  } catch (err) {
    console.error('Add resident error:', err);
    res.status(500).json({ message: 'Failed to add resident.', error: err.message });
  }
};

// @desc    Update Resident
// @route   PUT /api/residents/:id
exports.updateResident = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    const oldRoomId = resident.roomId;
    const {
      name,
      mobile,
      email,
      age,
      gender,
      roomNumber,
      bedLabel,
      joiningDate,
      monthlyRent,
      deposit,
      status,
      foodPreference,
      emergencyName,
      emergencyPhone,
      emergencyRelation,
      idProofNumber
    } = req.body;

    if (name) resident.name = name;
    if (mobile) resident.mobile = mobile;
    if (email !== undefined) resident.email = email;
    if (age !== undefined) resident.age = Number(age);
    if (gender) resident.gender = gender;
    if (bedLabel) resident.bedLabel = bedLabel;
    if (monthlyRent !== undefined) resident.monthlyRent = Number(monthlyRent);
    if (deposit !== undefined) resident.deposit = Number(deposit);
    if (status) resident.status = status;
    if (foodPreference) resident.foodPreference = foodPreference;
    if (idProofNumber !== undefined) resident.idProofNumber = idProofNumber;

    if (joiningDate) {
      resident.joiningDate = new Date(joiningDate);
      resident.nextMonthlyExpiryDate = calculateNextMonthlyExpiry(resident.joiningDate);
    }

    if (emergencyName || emergencyPhone) {
      resident.emergencyContact = {
        name: emergencyName || resident.emergencyContact?.name || '',
        phone: emergencyPhone || resident.emergencyContact?.phone || '',
        relation: emergencyRelation || resident.emergencyContact?.relation || 'Parent'
      };
    }

    let roomChanged = false;
    if (roomNumber && roomNumber !== resident.roomNumber) {
      const newRoom = await Room.findOne({ pgId, roomNumber });
      if (!newRoom) {
        return res.status(400).json({ message: `Destination room ${roomNumber} does not exist.` });
      }
      resident.roomNumber = roomNumber;
      resident.roomId = newRoom._id;
      roomChanged = true;
    }

    await resident.save();

    if (oldRoomId) await recalculateRoomBeds(pgId, oldRoomId);
    if (roomChanged && resident.roomId) await recalculateRoomBeds(pgId, resident.roomId);

    res.json({ message: 'Resident updated successfully!', resident });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update resident.', error: err.message });
  }
};

// @desc    Submit 15-Day Vacate Notice
// @route   POST /api/residents/:id/vacate-notice
exports.submitVacateNotice = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    const noticeDays = Number(req.body.noticeDays) || 15;
    const now = new Date();
    const plannedVacate = new Date(now.getTime() + noticeDays * 24 * 60 * 60 * 1000);

    resident.isUnderNotice = true;
    resident.status = 'On Notice';
    resident.noticeDate = now;
    resident.noticeDays = noticeDays;
    resident.vacateDate = plannedVacate;
    await resident.save();

    res.json({
      message: `15-Day Vacate Notice submitted for ${resident.name}. Scheduled move-out: ${plannedVacate.toDateString()}.`,
      resident
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to submit vacate notice.', error: err.message });
  }
};

// @desc    Renew Monthly Membership (Next Month Cycle)
// @route   POST /api/residents/:id/renew
exports.renewResident = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    const currentExpiry = resident.nextMonthlyExpiryDate ? new Date(resident.nextMonthlyExpiryDate) : new Date();
    const newExpiry = calculateNextMonthlyExpiry(currentExpiry);

    resident.nextMonthlyExpiryDate = newExpiry;
    resident.status = 'Active';
    resident.paymentStatus = 'Paid';
    await resident.save();

    res.json({
      message: `Membership renewed for ${resident.name}! New cycle valid until ${newExpiry.toDateString()}.`,
      resident,
      newExpiryDate: newExpiry
    });
  } catch (err) {
    res.status(500).json({ message: 'Failed to renew resident membership.', error: err.message });
  }
};

// @desc    Vacate Resident Immediately
// @route   POST /api/residents/:id/vacate
exports.vacateResident = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    resident.status = 'Vacated';
    resident.vacateDate = new Date();
    await resident.save();

    if (resident.roomId) {
      await recalculateRoomBeds(pgId, resident.roomId);
    }

    res.json({ message: `Resident ${resident.name} marked as Vacated. Bed is now available!`, resident });
  } catch (err) {
    res.status(500).json({ message: 'Failed to vacate resident.', error: err.message });
  }
};

// @desc    Delete Resident (Soft Deletion: Clears room bed, preserves payments & attendance!)
// @route   DELETE /api/residents/:id
exports.deleteResident = async (req, res) => {
  try {
    const pgId = req.pgId;
    const resident = await Resident.findOne({ _id: req.params.id, pgId });
    if (!resident) {
      return res.status(404).json({ message: 'Resident not found.' });
    }

    const roomId = resident.roomId;
    // Mark vacated so historical payments and attendance remain linked
    resident.status = 'Vacated';
    resident.vacateDate = new Date();
    await resident.save();

    if (roomId) {
      await recalculateRoomBeds(pgId, roomId);
    }

    res.json({ message: `Resident ${resident.name} archived as Vacated. Historical records preserved.` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete resident.', error: err.message });
  }
};
