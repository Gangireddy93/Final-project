const Room = require('../models/Room');
const Resident = require('../models/Resident');

// Helper to determine status and beds
const updateRoomStats = (room) => {
  const capacity = room.capacity || 4;
  let occupied = 0;
  
  if (!room.beds || room.beds.length === 0) {
    room.beds = [];
    for (let i = 1; i <= capacity; i++) {
      room.beds.push({
        bedLabel: `Bed ${i}`,
        status: 'available',
        residentId: null,
        residentName: ''
      });
    }
  }

  occupied = room.beds.filter(b => b.status === 'occupied').length;
  room.occupiedBeds = occupied;
  room.availableBeds = Math.max(0, capacity - occupied);

  if (room.status === 'maintenance') {
    // leave as maintenance
  } else if (room.availableBeds === 0) {
    room.status = 'full';
  } else if (occupied === 0) {
    room.status = 'available';
  } else {
    room.status = 'partially_occupied';
  }
};

// @desc    Get All Rooms
// @route   GET /api/rooms
exports.getRooms = async (req, res) => {
  try {
    const pgId = req.pgId;
    const rooms = await Room.find({ pgId }).sort({ roomNumber: 1 });
    res.json({ rooms });
  } catch (err) {
    res.status(500).json({ message: 'Failed to fetch rooms.', error: err.message });
  }
};

// @desc    Add New Room
// @route   POST /api/rooms
exports.addRoom = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { roomNumber, floor, capacity, monthlyRentPerBed, type, washroom, status } = req.body;

    if (!roomNumber) {
      return res.status(400).json({ message: 'Room number is required (e.g. 105, 204, 301).' });
    }

    const cleanRoomNum = String(roomNumber).trim();
    const existing = await Room.findOne({
      pgId,
      roomNumber: { $regex: new RegExp(`^${cleanRoomNum}$`, 'i') }
    });

    if (existing) {
      return res.status(400).json({
        message: `Room "${cleanRoomNum}" already exists in this PG. Please enter a different room number (e.g. ${cleanRoomNum}A or ${Number(cleanRoomNum) + 1 || '105'}).`
      });
    }

    const roomCapacity = Math.max(1, Number(capacity) || 4);
    const roomFloor = Math.max(0, Number(floor) || 1);
    const roomRent = Math.max(0, Number(monthlyRentPerBed) || 7000);

    const beds = [];
    for (let i = 1; i <= roomCapacity; i++) {
      beds.push({
        bedLabel: `Bed ${i}`,
        status: 'available',
        residentId: null,
        residentName: ''
      });
    }

    const newRoom = new Room({
      pgId,
      roomNumber: cleanRoomNum,
      floor: roomFloor,
      capacity: roomCapacity,
      occupiedBeds: 0,
      availableBeds: roomCapacity,
      monthlyRentPerBed: roomRent,
      type: type || 'Non-AC',
      washroom: washroom || 'Attached',
      status: status || 'available',
      beds
    });

    await newRoom.save();
    res.status(201).json({ message: `Room ${cleanRoomNum} created successfully with ${roomCapacity} beds!`, room: newRoom });
  } catch (err) {
    console.error('Add room error:', err);
    res.status(500).json({ message: 'Failed to add room.', error: err.message });
  }
};

// @desc    Update Room
// @route   PUT /api/rooms/:id
exports.updateRoom = async (req, res) => {
  try {
    const pgId = req.pgId;
    const { roomNumber, floor, capacity, monthlyRentPerBed, type, washroom, status } = req.body;

    const room = await Room.findOne({ _id: req.params.id, pgId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    if (roomNumber) room.roomNumber = roomNumber;
    if (floor !== undefined) room.floor = Number(floor);
    if (monthlyRentPerBed !== undefined) room.monthlyRentPerBed = Number(monthlyRentPerBed);
    if (type) room.type = type;
    if (washroom) room.washroom = washroom;
    if (status) room.status = status;

    if (capacity && Number(capacity) !== room.capacity) {
      const newCap = Number(capacity);
      room.capacity = newCap;
      // adjust beds array
      while (room.beds.length < newCap) {
        room.beds.push({
          bedLabel: `Bed ${room.beds.length + 1}`,
          status: 'available',
          residentId: null,
          residentName: ''
        });
      }
    }

    updateRoomStats(room);
    await room.save();

    res.json({ message: 'Room updated successfully!', room });
  } catch (err) {
    res.status(500).json({ message: 'Failed to update room.', error: err.message });
  }
};

// @desc    Delete Room
// @route   DELETE /api/rooms/:id
exports.deleteRoom = async (req, res) => {
  try {
    const pgId = req.pgId;
    const room = await Room.findOne({ _id: req.params.id, pgId });
    if (!room) {
      return res.status(404).json({ message: 'Room not found.' });
    }

    // Check if residents are assigned
    const activeResidents = await Resident.countDocuments({ pgId, roomId: room._id, status: 'Active' });
    if (activeResidents > 0) {
      return res.status(400).json({
        message: `Cannot delete room ${room.roomNumber}. It currently has ${activeResidents} active residents. Vacate or transfer them first.`
      });
    }

    await Room.deleteOne({ _id: room._id });
    res.json({ message: `Room ${room.roomNumber} deleted successfully!` });
  } catch (err) {
    res.status(500).json({ message: 'Failed to delete room.', error: err.message });
  }
};

