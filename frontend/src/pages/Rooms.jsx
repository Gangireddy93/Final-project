import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  DoorOpen,
  Plus,
  Trash2,
  Edit,
  UserCheck,
  CheckCircle,
  AlertCircle,
  Wrench,
  Search,
  Users,
  X,
  Layers,
  BedDouble
} from 'lucide-react';

export default function Rooms({ onNavigate }) {
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filterFloor, setFilterFloor] = useState('all');
  const [filterStatus, setFilterStatus] = useState('all');
  const [search, setSearch] = useState('');
  const [toastMsg, setToastMsg] = useState({ text: '', type: 'success' });

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoom, setEditingRoom] = useState(null);
  const [formData, setFormData] = useState({
    roomNumber: '',
    floor: 1,
    capacity: 4,
    monthlyRentPerBed: 7000,
    type: 'Non-AC',
    washroom: 'Attached',
    status: 'available'
  });

  const fetchRooms = async () => {
    try {
      setLoading(true);
      const res = await api.getRooms();
      setRooms(res.rooms || []);
    } catch (err) {
      console.error('Fetch rooms error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchRooms();
  }, []);

  const getSuggestedNextRoom = () => {
    if (!rooms || rooms.length === 0) return '101';
    const numbers = rooms.map(r => parseInt(r.roomNumber, 10)).filter(n => !isNaN(n));
    if (numbers.length === 0) return '105';
    const max = Math.max(...numbers);
    return String(max + 1);
  };

  const handleOpenAdd = () => {
    setEditingRoom(null);
    const suggested = getSuggestedNextRoom();
    setFormData({
      roomNumber: suggested,
      floor: suggested.length >= 3 ? parseInt(suggested.charAt(0), 10) || 1 : 1,
      capacity: 4,
      monthlyRentPerBed: 7000,
      type: 'Non-AC',
      washroom: 'Attached',
      status: 'available'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (room) => {
    setEditingRoom(room);
    setFormData({
      roomNumber: room.roomNumber,
      floor: room.floor,
      capacity: room.capacity,
      monthlyRentPerBed: room.monthlyRentPerBed,
      type: room.type || 'Non-AC',
      washroom: room.washroom || 'Attached',
      status: room.status
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    if (!formData.roomNumber.trim()) {
      setToastMsg({ text: 'Please enter a valid room number.', type: 'error' });
      return;
    }

    try {
      const payload = {
        ...formData,
        roomNumber: formData.roomNumber.trim(),
        floor: Number(formData.floor) || 1,
        capacity: Number(formData.capacity) || 4,
        monthlyRentPerBed: Number(formData.monthlyRentPerBed) || 7000
      };

      if (editingRoom) {
        await api.updateRoom(editingRoom._id, payload);
        setToastMsg({ text: `Room ${payload.roomNumber} updated successfully!`, type: 'success' });
      } else {
        const res = await api.addRoom(payload);
        setToastMsg({ text: res.message || `Room ${payload.roomNumber} added successfully!`, type: 'success' });
      }
      setIsModalOpen(false);
      fetchRooms();
      setTimeout(() => setToastMsg({ text: '', type: 'success' }), 4000);
    } catch (err) {
      setToastMsg({ text: err.message || 'Operation failed.', type: 'error' });
    }
  };

  const handleDelete = async (roomId, roomNumber) => {
    if (!window.confirm(`Are you sure you want to delete Room ${roomNumber}? Active occupants must be vacated first.`)) return;
    try {
      const res = await api.deleteRoom(roomId);
      setToastMsg({ text: res.message || `Room ${roomNumber} deleted.`, type: 'success' });
      fetchRooms();
      setTimeout(() => setToastMsg({ text: '', type: 'success' }), 4000);
    } catch (err) {
      setToastMsg({ text: err.message || 'Failed to delete room.', type: 'error' });
    }
  };

  const getStatusBadge = (status, available, capacity) => {
    if (status === 'maintenance') {
      return {
        label: 'Under Maintenance',
        color: 'bg-slate-100 text-slate-700 border-slate-300',
        dot: 'bg-slate-400'
      };
    }
    if (available === 0) {
      return {
        label: 'Full (0 Beds Free)',
        color: 'bg-rose-50 text-rose-700 border-rose-200',
        dot: 'bg-rose-500'
      };
    }
    if (available === capacity) {
      return {
        label: `Empty (${available} Beds Free)`,
        color: 'bg-emerald-50 text-emerald-700 border-emerald-200',
        dot: 'bg-emerald-500'
      };
    }
    return {
      label: `Partially Available (${available} Free)`,
      color: 'bg-amber-50 text-amber-700 border-amber-200',
      dot: 'bg-amber-500'
    };
  };

  // Filter logic
  const filtered = rooms.filter(r => {
    if (filterFloor !== 'all' && r.floor !== Number(filterFloor)) return false;
    if (filterStatus === 'available' && r.availableBeds === 0) return false;
    if (filterStatus === 'full' && r.availableBeds > 0) return false;
    if (filterStatus === 'maintenance' && r.status !== 'maintenance') return false;
    if (search && !r.roomNumber.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const totalCapacity = rooms.reduce((acc, r) => acc + (r.capacity || 0), 0);
  const totalOccupied = rooms.reduce((acc, r) => acc + (r.occupiedBeds || 0), 0);
  const totalAvailable = rooms.reduce((acc, r) => acc + (r.availableBeds || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Alert */}
      {toastMsg.text && (
        <div
          className={`p-3.5 rounded-2xl border text-xs font-semibold flex items-center justify-between shadow-xs ${
            toastMsg.type === 'error'
              ? 'bg-rose-50 border-rose-200 text-rose-800'
              : 'bg-emerald-50 border-emerald-200 text-emerald-800'
          }`}
        >
          <span>{toastMsg.text}</span>
          <button onClick={() => setToastMsg({ text: '', type: 'success' })} className="hover:opacity-75">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header & Overview */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <DoorOpen className="w-6 h-6 text-indigo-600" />
            Room & Bed Management Matrix
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Visual statuses: Green (Available Beds) • Red (Full) • Yellow (Partial) • Grey (Maintenance)
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-2 shadow-md shadow-indigo-600/20 shrink-0 self-start sm:self-auto"
        >
          <Plus className="w-4 h-4" />
          Add New Room
        </button>
      </div>

      {/* Aggregate Indicators */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Total PG Rooms</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">{rooms.length}</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Total Bed Capacity</p>
          <p className="text-2xl font-black text-indigo-600 mt-0.5">{totalCapacity} Beds</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Occupied Beds</p>
          <p className="text-2xl font-black text-rose-600 mt-0.5">{totalOccupied} Beds</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Available Vacant Beds</p>
          <p className="text-2xl font-black text-emerald-600 mt-0.5">{totalAvailable} Free</p>
        </div>
      </div>

      {/* Filters & Search */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex flex-wrap items-center gap-2">
          {/* Status Filter */}
          <select
            value={filterStatus}
            onChange={(e) => setFilterStatus(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-600"
          >
            <option value="all">All Room Statuses</option>
            <option value="available">🟢 Available Beds Only</option>
            <option value="full">🔴 Full Rooms</option>
            <option value="maintenance">⚪ Under Maintenance</option>
          </select>

          {/* Floor Filter */}
          <select
            value={filterFloor}
            onChange={(e) => setFilterFloor(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-600"
          >
            <option value="all">All Floors</option>
            <option value="1">1st Floor</option>
            <option value="2">2nd Floor</option>
            <option value="3">3rd Floor</option>
            <option value="4">4th Floor</option>
            <option value="5">5th Floor</option>
          </select>
        </div>

        {/* Search */}
        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search room number..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
          />
        </div>
      </div>

      {/* Rooms Interactive Cards Grid */}
      {loading ? (
        <div className="text-center py-12 text-slate-500 text-xs">Loading rooms matrix...</div>
      ) : filtered.length === 0 ? (
        <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl p-8 shadow-xs">
          <DoorOpen className="w-10 h-10 text-slate-400 mx-auto mb-2" />
          <p className="text-sm font-semibold text-slate-700">No rooms match your filter.</p>
          <button
            onClick={handleOpenAdd}
            className="mt-3 px-3.5 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 text-xs font-bold border border-indigo-200"
          >
            + Add New Room
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
          {filtered.map(room => {
            const badge = getStatusBadge(room.status, room.availableBeds, room.capacity);
            return (
              <div
                key={room._id}
                className="bg-white border border-slate-200 hover:border-indigo-300 rounded-3xl p-5 space-y-4 transition shadow-xs hover:shadow-md"
              >
                {/* Room Header */}
                <div className="flex items-start justify-between">
                  <div>
                    <div className="flex items-center gap-2">
                      <h3 className="text-lg font-black text-slate-900">Room {room.roomNumber}</h3>
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-slate-100 text-slate-600">
                        Floor {room.floor}
                      </span>
                    </div>
                    <p className="text-xs text-slate-500 mt-0.5">
                      {room.type} • {room.washroom} Washroom • ₹{room.monthlyRentPerBed?.toLocaleString('en-IN')}/bed
                    </p>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      onClick={() => handleOpenEdit(room)}
                      className="p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
                      title="Edit Room Configuration"
                    >
                      <Edit className="w-3.5 h-3.5" />
                    </button>
                    <button
                      onClick={() => handleDelete(room._id, room.roomNumber)}
                      className="p-1.5 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                      title="Delete Room"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </div>
                </div>

                {/* Status Indicator Pill */}
                <div className={`p-2 rounded-xl border flex items-center justify-between text-xs font-semibold ${badge.color}`}>
                  <div className="flex items-center gap-2">
                    <span className={`w-2 h-2 rounded-full ${badge.dot}`} />
                    <span>{badge.label}</span>
                  </div>
                  <span className="text-[11px] font-bold">
                    {room.occupiedBeds} / {room.capacity} Beds
                  </span>
                </div>

                {/* Bed Slots Grid */}
                <div className="space-y-1.5">
                  <p className="text-[10px] font-bold uppercase tracking-wider text-slate-400">
                    Bed Occupancy Roster:
                  </p>
                  <div className="grid grid-cols-2 gap-2 text-xs">
                    {room.beds?.map((bed, idx) => {
                      const isOccupied = bed.status === 'occupied';
                      return (
                        <div
                          key={idx}
                          className={`p-2.5 rounded-xl border flex items-center gap-2 transition ${
                            isOccupied
                              ? 'bg-rose-50/70 border-rose-200 text-rose-900'
                              : 'bg-emerald-50/70 border-emerald-200 text-emerald-900'
                          }`}
                        >
                          <div
                            className={`w-6 h-6 rounded-lg flex items-center justify-center font-bold text-[10px] ${
                              isOccupied ? 'bg-rose-200 text-rose-800' : 'bg-emerald-200 text-emerald-800'
                            }`}
                          >
                            {idx + 1}
                          </div>
                          <div className="truncate flex-1">
                            <p className="font-bold text-[11px] leading-tight truncate">
                              {bed.bedLabel}
                            </p>
                            <p className="text-[10px] opacity-75 truncate">
                              {isOccupied ? (bed.residentName || 'Occupied') : 'Vacant'}
                            </p>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add / Edit Room Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingRoom ? `Edit Room ${editingRoom.roomNumber}` : 'Add New Room'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room Number</label>
                  <input
                    type="text"
                    required
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    placeholder="e.g. 105, 204"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Floor Number</label>
                  <input
                    type="number"
                    min="0"
                    max="10"
                    value={formData.floor}
                    onChange={(e) => setFormData({ ...formData, floor: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bed Capacity</label>
                  <input
                    type="number"
                    min="1"
                    max="10"
                    value={formData.capacity}
                    onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Rent / Bed (₹)</label>
                  <input
                    type="number"
                    value={formData.monthlyRentPerBed}
                    onChange={(e) => setFormData({ ...formData, monthlyRentPerBed: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">AC Type</label>
                  <select
                    value={formData.type}
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Non-AC">Non-AC</option>
                    <option value="AC">AC</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Washroom</label>
                  <select
                    value={formData.washroom}
                    onChange={(e) => setFormData({ ...formData, washroom: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Attached">Attached</option>
                    <option value="Common">Common</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Room Status</label>
                <select
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                >
                  <option value="available">Normal Auto-Calculated</option>
                  <option value="maintenance">Under Maintenance / Deep Clean</option>
                </select>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-md shadow-indigo-600/20"
                >
                  {editingRoom ? 'Update Room' : 'Add Room'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
