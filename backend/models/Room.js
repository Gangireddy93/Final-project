const mongoose = require('mongoose');

const BedSchema = new mongoose.Schema({
  bedLabel: { type: String, required: true }, // e.g. "Bed 1", "Bed 2" or "A", "B"
  status: { type: String, enum: ['available', 'occupied', 'maintenance'], default: 'available' },
  residentId: { type: mongoose.Schema.Types.ObjectId, ref: 'Resident', default: null },
  residentName: { type: String, default: '' }
});

const RoomSchema = new mongoose.Schema({
  pgId: { type: mongoose.Schema.Types.ObjectId, ref: 'PGProperty', required: true, index: true },
  roomNumber: { type: String, required: true },
  floor: { type: Number, default: 1 },
  capacity: { type: Number, required: true, default: 4 },
  occupiedBeds: { type: Number, default: 0 },
  availableBeds: { type: Number, default: 4 },
  monthlyRentPerBed: { type: Number, default: 7000 },
  type: { type: String, enum: ['AC', 'Non-AC'], default: 'Non-AC' },
  washroom: { type: String, enum: ['Attached', 'Common'], default: 'Attached' },
  status: { 
    type: String, 
    enum: ['available', 'full', 'partially_occupied', 'maintenance'], 
    default: 'available' 
  },
  beds: [BedSchema]
}, { timestamps: true });

RoomSchema.index({ pgId: 1, roomNumber: 1 }, { unique: true });

module.exports = mongoose.model('Room', RoomSchema);

