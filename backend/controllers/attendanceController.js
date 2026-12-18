const Attendance = require('../models/Attendance');
const Resident = require('../models/Resident');

const getTodayString = () => {
  const now = new Date();
  const year = now.getFullYear();
  const month = String(now.getMonth() + 1).padStart(2, '0');
  const day = String(now.getDate()).padStart(2, '0');
  return `${year}-${month}-${day}`;
};

// @desc    Get Attendance for Date (Populate missing residents automatically)
// @route   GET /api/attendance
exports.getAttendanceByDate = async (req, res) => {
  try {
    const pgId = req.pgId;
    const date = req.query.date || getTodayString();

    const activeResidents = await Resident.find({ pgId, status: 'Active' }).sort({ roomNumber: 1, name: 1 });
    let attendanceRecords = await Attendance.find({ pgId, date });

    const attendanceMap = new Map();
    attendanceRecords.forEach(att => attendanceMap.set(att.residentId.toString(), att));

    // Ensure every active resident has an attendance record for this date
    const finalRecords = [];
    for (const resDoc of activeResidents) {
      let record = attendanceMap.get(resDoc._id.toString());
      if (!record) {
        record = new Attendance({
          pgId,
          date,
          residentId: resDoc._id,
          residentName: resDoc.name,
          roomNumber: resDoc.roomNumber,
          residentStatus: 'Present',
          checkInTime: '08:00 AM',
          meals: {
            breakfast: { eaten: true, optedOut: false, time: '08:15 AM' },
            lunch: { eaten: true, optedOut: false, time: '01:10 PM' },
            dinner: { eaten: true, optedOut: false, time: '08:30 PM' }
          }
        });
        await record.save();
      }
      finalRecords.push(record);
    }

    // Calculate metrics
    let presentCount = 0;
    let absentCount = 0;
    let leaveCount = 0;
    let lateCount = 0;
    let breakfastCount = 0;
    let lunchCount = 0;
    let dinnerCount = 0;
    let totalSkippedMeals = 0;

    finalRecords.forEach(r => {
      if (r.residentStatus === 'Present') presentCount++;
      else if (r.residentStatus === 'Absent') absentCount++;
      else if (r.residentStatus === 'Leave') leaveCount++;
      else if (r.residentStatus === 'Late') lateCount++;

      if (r.meals?.breakfast?.eaten && !r.meals?.breakfast?.optedOut) breakfastCount++;
      else totalSkippedMeals++;

      if (r.meals?.lunch?.eaten && !r.meals?.lunch?.optedOut) lunchCount++;
      else totalSkippedMeals++;

      if (r.meals?.dinner?.eaten && !r.meals?.dinner?.optedOut) dinnerCount++;
      else totalSkippedMeals++;
    });

    res.json({
      date,
      totalResidents: activeResidents.length,
      metrics: {
        presentCount,
        absentCount,
        leaveCount,
        lateCount,
        breakfastCount,
        lunchCount,
        dinnerCount,
        totalMealsServed: breakfastCount + lunchCount + dinnerCount,
        totalSkippedMeals
      },
      records: finalRecords
    });
  } catch (err) {
    console.error('Attendance fetch error:', err);
    res.status(500).json({ message: 'Failed to fetch attendance.', error: err.message });
  }
};

// @desc    Update Single Resident Attendance (Physical or Meals)
// @route   PUT /api/attendance/:id
exports.updateAttendanceRecord = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { residentStatus, checkInTime, leaveReason, meals } = req.body;

    const record = await Attendance.findOne({ _id: req.params.id, pgId });
    if (!record) {
      return res.status(404).json({ message: 'Attendance record not found.' });
    }

    if (residentStatus) record.residentStatus = residentStatus;
    if (checkInTime) record.checkInTime = checkInTime;
    if (leaveReason !== undefined) record.leaveReason = leaveReason;
    if (meals) {
      if (meals.breakfast !== undefined) record.meals.breakfast = { ...record.meals.breakfast, ...meals.breakfast };
      if (meals.lunch !== undefined) record.meals.lunch = { ...record.meals.lunch, ...meals.lunch };
      if (meals.dinner !== undefined) record.meals.dinner = { ...record.meals.dinner, ...meals.dinner };
    }

    await record.save();
    res.json({ message: 'Attendance updated successfully!', record });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update attendance.', error: err.message });
  }
};

// @desc    Bulk Mark All as Present or Toggle Meal
// @route   POST /api/attendance/bulk-update
exports.bulkUpdateAttendance = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { date, status, mealType, mealValue } = req.body;
    const targetDate = date || getTodayString();

    const filter = { pgId, date: targetDate };

    if (status) {
      await Attendance.updateMany(filter, { $set: { residentStatus: status } });
    } else if (mealType && mealValue !== undefined) {
      const updateField = `meals.${mealType.toLowerCase()}.eaten`;
      await Attendance.updateMany(filter, { $set: { [updateField]: mealValue } });
    }

    const updated = await Attendance.find(filter);
    res.json({ message: 'Bulk attendance updated successfully!', records: updated });
  } catch (err) {
    res.status(500).json({ message: 'Bulk update failed.', error: err.message });
  }
};

// @desc    Get Resident's Own Today Meal Opt-In/Opt-Out Status
// @route   GET /api/attendance/my-today-meals
exports.getMyTodayMeals = async (req, res) => {
  try {
    const pgId = req.pgId;
    const today = getTodayString();
    
    // Look up resident by mobile or id
    let resident = await Resident.findOne({ mobile: req.user?.mobile, pgId });
    if (!resident && req.user?.residentId) {
      resident = await Resident.findById(req.user.residentId);
    }

    if (!resident) {
      return res.json({
        date: today,
        meals: {
          breakfast: { eaten: true, optedOut: false },
          lunch: { eaten: true, optedOut: false },
          dinner: { eaten: true, optedOut: false }
        }
      });
    }

    let record = await Attendance.findOne({ pgId, date: today, residentId: resident._id });
    if (!record) {
      record = new Attendance({
        pgId,
        date: today,
        residentId: resident._id,
        residentName: resident.name,
        roomNumber: resident.roomNumber,
        residentStatus: 'Present',
        meals: {
          breakfast: { eaten: true, optedOut: false, time: '08:00 AM' },
          lunch: { eaten: true, optedOut: false, time: '01:00 PM' },
          dinner: { eaten: true, optedOut: false, time: '08:00 PM' }
        }
      });
      await record.save();
    }

    return res.json({
      date: today,
      residentName: resident.name,
      roomNumber: resident.roomNumber,
      meals: record.meals
    });
  } catch (err) {
    console.error('getMyTodayMeals error:', err);
    res.status(500).json({ message: 'Failed to fetch meal attendance.', error: err.message });
  }
};

// @desc    Toggle Resident Meal (Breakfast/Lunch/Dinner Yes or No)
// @route   POST /api/attendance/my-meal-toggle
exports.toggleMyMeal = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { meal, eaten, date } = req.body;
    const targetDate = date || getTodayString();
    const mealKey = meal?.toLowerCase();

    if (!['breakfast', 'lunch', 'dinner'].includes(mealKey)) {
      return res.status(400).json({ message: 'Invalid meal specified. Must be breakfast, lunch, or dinner.' });
    }

    let resident = await Resident.findOne({ mobile: req.user?.mobile, pgId });
    if (!resident && req.user?.residentId) {
      resident = await Resident.findById(req.user.residentId);
    }

    if (!resident) {
      return res.status(404).json({ message: 'Resident record not found.' });
    }

    let record = await Attendance.findOne({ pgId, date: targetDate, residentId: resident._id });
    if (!record) {
      record = new Attendance({
        pgId,
        date: targetDate,
        residentId: resident._id,
        residentName: resident.name,
        roomNumber: resident.roomNumber,
        residentStatus: 'Present',
        meals: {
          breakfast: { eaten: true, optedOut: false },
          lunch: { eaten: true, optedOut: false },
          dinner: { eaten: true, optedOut: false }
        }
      });
    }

    const isEating = eaten !== false;
    record.meals[mealKey] = {
      eaten: isEating,
      optedOut: !isEating,
      time: new Date().toLocaleTimeString('en-US', { hour: '2-digit', minute: '2-digit' })
    };

    await record.save();

    res.json({
      message: `${meal} status updated to ${isEating ? 'YES (Eating)' : 'NO (Opted out)'}!`,
      meals: record.meals
    });
  } catch (err) {
    console.error('toggleMyMeal error:', err);
    res.status(500).json({ message: 'Failed to toggle meal preference.', error: err.message });
  }
};

// @desc    Get Logged-in Resident's Attendance History (Past 7 Days Matrix)
// @route   GET /api/attendance/my-history
exports.getMyAttendanceHistory = async (req, res) => {
  try {
    const pgId = req.pgId;
    let resident = await Resident.findOne({ mobile: req.user?.mobile, pgId });
    if (!resident && req.user?.residentId) {
      resident = await Resident.findById(req.user.residentId);
    }

    if (!resident) {
      return res.json({ history: [] });
    }

    const daysCount = 7;
    const history = [];
    const now = new Date();

    for (let i = 0; i < daysCount; i++) {
      const d = new Date(now);
      d.setDate(d.getDate() - i);
      const dateStr = d.toISOString().split('T')[0];
      const dayName = d.toLocaleDateString('en-US', { weekday: 'short' });
      const displayDate = d.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' });

      let record = await Attendance.findOne({ pgId, date: dateStr, residentId: resident._id });
      if (!record) {
        history.push({
          date: dateStr,
          displayDate,
          day: dayName,
          status: 'Present',
          checkInTime: '08:00 AM',
          breakfast: true,
          lunch: true,
          dinner: true
        });
      } else {
        history.push({
          date: dateStr,
          displayDate,
          day: dayName,
          status: record.residentStatus || 'Present',
          checkInTime: record.checkInTime || '08:00 AM',
          breakfast: !!record.meals?.breakfast?.eaten && !record.meals?.breakfast?.optedOut,
          lunch: !!record.meals?.lunch?.eaten && !record.meals?.lunch?.optedOut,
          dinner: !!record.meals?.dinner?.eaten && !record.meals?.dinner?.optedOut
        });
      }
    }

    res.json({
      residentName: resident.name,
      roomNumber: resident.roomNumber,
      bedLabel: resident.bedLabel,
      history
    });
  } catch (err) {
    console.error('getMyAttendanceHistory error:', err);
    res.status(500).json({ message: 'Failed to fetch attendance history.', error: err.message });
  }
};

