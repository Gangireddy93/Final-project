const Complaint = require('../models/Complaint');
const Resident = require('../models/Resident');

// @desc    Get Complaints (Role-scoped: Residents see their own; Owners/Staff see all)
// @route   GET /api/complaints
exports.getComplaints = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { status, category, priority } = req.query;

    const filter = { pgId };
    if (status) filter.status = status;
    if (category) filter.category = category;
    if (priority) filter.priority = priority;

    // If logged in as resident, restrict to own complaints
    if (req.user && req.user.role === 'resident') {
      const resDoc = await Resident.findOne({ mobile: req.user.mobile, pgId });
      if (resDoc) {
        filter.residentId = resDoc._id;
      }
    }

    const complaints = await Complaint.find(filter).sort({ createdAt: -1 });

    const stats = {
      pending: complaints.filter(c => c.status === 'Pending').length,
      processing: complaints.filter(c => c.status === 'Processing').length,
      completed: complaints.filter(c => c.status === 'Completed').length,
      highPriority: complaints.filter(c => c.priority === 'High' && c.status !== 'Completed').length
    };

    res.json({ complaints, stats });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch complaints.', error: err.message });
  }
};

// @desc    Create Complaint (By Resident or Front Desk)
// @route   POST /api/complaints
exports.addComplaint = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { residentId, residentName, roomNumber, category, priority, title, description } = req.body;

    if (!title || !description || !category) {
      return res.status(400).json({ message: 'Title, description and category are required.' });
    }

    let finalName = residentName;
    let finalRoom = roomNumber;
    let finalResidentId = residentId;

    if (req.user && req.user.role === 'resident') {
      const resident = await Resident.findOne({ mobile: req.user.mobile, pgId });
      if (resident) {
        finalResidentId = resident._id;
        finalName = resident.name;
        finalRoom = resident.roomNumber;
      }
    }

    const complaint = new Complaint({
      pgId,
      residentId: finalResidentId,
      residentName: finalName || 'Resident',
      roomNumber: finalRoom || '101',
      category,
      priority: priority || 'Medium',
      title,
      description,
      status: 'Pending'
    });

    await complaint.save();
    res.status(201).json({ message: 'Complaint registered successfully! Our team is on it.', complaint });
  } catch (err) {
    res.status(500).json({ message: 'Failed to create complaint.', error: err.message });
  }
};

// @desc    Update Complaint Status / Assign Employee
// @route   PUT /api/complaints/:id
exports.updateComplaint = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { status, assignedEmployee, assignedEmployeeId, resolutionNotes } = req.body;

    const complaint = await Complaint.findOne({ _id: req.params.id, pgId });
    if (!complaint) {
      return res.status(404).json({ message: 'Complaint not found.' });
    }

    if (status) complaint.status = status;
    if (assignedEmployee) complaint.assignedEmployee = assignedEmployee;
    if (assignedEmployeeId) complaint.assignedEmployeeId = assignedEmployeeId;
    if (resolutionNotes !== undefined) complaint.resolutionNotes = resolutionNotes;

    if (status === 'Completed' && !complaint.resolvedAt) {
      complaint.resolvedAt = new Date();
    }

    await complaint.save();
    res.json({ message: 'Complaint updated successfully!', complaint });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update complaint.', error: err.message });
  }
};

