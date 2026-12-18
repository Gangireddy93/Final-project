import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  UserPlus,
  Search,
  Filter,
  Trash2,
  Edit,
  Eye,
  LogOut,
  Phone,
  Mail,
  DoorOpen,
  Calendar,
  CreditCard,
  CheckCircle2,
  Clock,
  X,
  RefreshCw,
  BellRing,
  CalendarCheck,
  AlertTriangle,
  Sparkles
} from 'lucide-react';

export default function Residents() {
  const [residents, setResidents] = useState([]);
  const [rooms, setRooms] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('Active');
  const [selectedResident, setSelectedResident] = useState(null);
  const [detailData, setDetailData] = useState(null);
  const [actionNotice, setActionNotice] = useState('');

  // Add / Edit Modal
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    age: 24,
    gender: 'Male',
    roomNumber: '101',
    bedLabel: 'Bed 1',
    joiningDate: new Date().toISOString().split('T')[0],
    monthlyRent: 7000,
    deposit: 5000,
    foodPreference: 'Non-Veg',
    emergencyName: '',
    emergencyPhone: '',
    emergencyRelation: 'Parent'
  });

  // 15-Day Vacate Notice Modal
  const [noticeModalOpen, setNoticeModalOpen] = useState(false);
  const [noticeTarget, setNoticeTarget] = useState(null);
  const [noticeReason, setNoticeReason] = useState('Job relocation / Course completion');

  const loadData = async () => {
    try {
      setLoading(true);
      const [resData, roomData] = await Promise.all([
        api.getResidents({ status: statusFilter !== 'all' ? statusFilter : undefined }),
        api.getRooms()
      ]);
      setResidents(resData.residents || []);
      setRooms(roomData.rooms || []);
    } catch (err) {
      console.error('Failed to load residents:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadData();
  }, [statusFilter]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      mobile: '',
      email: '',
      age: 24,
      gender: 'Male',
      roomNumber: rooms[0]?.roomNumber || '101',
      bedLabel: 'Bed 1',
      joiningDate: new Date().toISOString().split('T')[0],
      monthlyRent: rooms[0]?.monthlyRentPerBed || 7000,
      deposit: 5000,
      foodPreference: 'Non-Veg',
      emergencyName: '',
      emergencyPhone: '',
      emergencyRelation: 'Parent'
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (resDoc) => {
    setEditingId(resDoc._id);
    const joinStr = resDoc.joiningDate ? new Date(resDoc.joiningDate).toISOString().split('T')[0] : new Date().toISOString().split('T')[0];
    setFormData({
      name: resDoc.name,
      mobile: resDoc.mobile,
      email: resDoc.email || '',
      age: resDoc.age || 24,
      gender: resDoc.gender || 'Male',
      roomNumber: resDoc.roomNumber,
      bedLabel: resDoc.bedLabel || 'Bed 1',
      joiningDate: joinStr,
      monthlyRent: resDoc.monthlyRent,
      deposit: resDoc.deposit,
      foodPreference: resDoc.foodPreference || 'Non-Veg',
      emergencyName: resDoc.emergencyContact?.name || '',
      emergencyPhone: resDoc.emergencyContact?.phone || '',
      emergencyRelation: resDoc.emergencyContact?.relation || 'Parent'
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateResident(editingId, formData);
      } else {
        await api.addResident(formData);
      }
      setIsModalOpen(false);
      setActionNotice(editingId ? 'Resident details updated!' : 'New resident onboarded successfully!');
      setTimeout(() => setActionNotice(''), 3500);
      loadData();
    } catch (err) {
      alert(err.message || 'Operation failed.');
    }
  };

  const handleRenew = async (resDoc) => {
    try {
      await api.renewResident(resDoc._id);
      setActionNotice(`✅ Renewed monthly stay for ${resDoc.name}! (+30 days added)`);
      setTimeout(() => setActionNotice(''), 3500);
      loadData();
    } catch (err) {
      alert(err.message || 'Renewal failed.');
    }
  };

  const handleOpenNotice = (resDoc) => {
    setNoticeTarget(resDoc);
    setNoticeReason('Job relocation / Course completion');
    setNoticeModalOpen(true);
  };

  const handleSubmitNotice = async (e) => {
    e.preventDefault();
    if (!noticeTarget) return;
    try {
      const res = await api.submitVacateNotice(noticeTarget._id, {
        noticeDays: 15,
        reason: noticeReason
      });
      setNoticeModalOpen(false);
      setActionNotice(`📋 15-Day Vacate Notice registered for ${noticeTarget.name}! Vacate date: ${new Date(res.vacateDate).toLocaleDateString()}`);
      setTimeout(() => setActionNotice(''), 4500);
      loadData();
    } catch (err) {
      alert(err.message || 'Notice submission failed.');
    }
  };

  const handleVacate = async (id, name) => {
    if (!window.confirm(`Mark ${name} as vacated immediately? This frees up their bed slot.`)) return;
    try {
      await api.vacateResident(id);
      setActionNotice(`${name} has been vacated.`);
      setTimeout(() => setActionNotice(''), 3500);
      loadData();
    } catch (err) {
      alert(err.message || 'Vacate failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete resident ${name} record? (Previous payment records will be preserved safely).`)) return;
    try {
      await api.deleteResident(id);
      setActionNotice(`${name} removed.`);
      setTimeout(() => setActionNotice(''), 3500);
      loadData();
    } catch (err) {
      alert(err.message || 'Delete failed.');
    }
  };

  const handleViewDetails = async (resDoc) => {
    setSelectedResident(resDoc);
    try {
      const data = await api.getResidentById(resDoc._id);
      setDetailData(data);
    } catch (err) {
      console.error(err);
    }
  };

  // Filter residents by search
  const filteredResidents = residents.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      r.name.toLowerCase().includes(q) ||
      r.mobile.includes(q) ||
      r.roomNumber.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Action Notice Alert */}
      {actionNotice && (
        <div className="p-3.5 rounded-2xl bg-indigo-50 border border-indigo-200 text-indigo-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{actionNotice}</span>
          <button onClick={() => setActionNotice('')} className="text-indigo-600 hover:text-indigo-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" />
            Resident Directory & Tenant Profiles
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Complete tenant lifecycle: joining date to next month expiry, 15-day notice, and room assignments
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-600/20 self-start sm:self-auto"
        >
          <UserPlus className="w-4 h-4" />
          Add Resident Check-in
        </button>
      </div>

      {/* Capacity & Statistics Banner */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Total PG Capacity</p>
          <p className="text-2xl font-black text-slate-900 mt-0.5">50 Beds</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Currently Occupied</p>
          <p className="text-2xl font-black text-rose-600 mt-0.5">40 Residents</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Available Vacant Beds</p>
          <p className="text-2xl font-black text-emerald-600 mt-0.5">10 Beds Free</p>
        </div>
        <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-xs">
          <p className="text-[11px] font-semibold text-slate-500">Occupancy Ratio</p>
          <p className="text-2xl font-black text-indigo-600 mt-0.5">80.0% Full</p>
        </div>
      </div>

      {/* Controls Bar: Filters and Search */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 flex flex-wrap items-center justify-between gap-3 shadow-xs">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 font-semibold focus:outline-none focus:border-indigo-600"
          >
            <option value="Active">Active Residents (Staying)</option>
            <option value="On Notice">On Notice (15-Day Policy)</option>
            <option value="Vacated">Vacated History</option>
            <option value="all">All Records</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by name, phone or room..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-600"
          />
        </div>
      </div>

      {/* Residents Table in Clean White */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-xs">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-400">Loading residents...</div>
        ) : filteredResidents.length === 0 ? (
          <div className="text-center py-12 p-6 text-slate-500 text-xs">No residents found matching criteria.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-500 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Resident</th>
                  <th className="py-3.5 px-3 font-semibold">Room & Bed</th>
                  <th className="py-3.5 px-3 font-semibold">Contact</th>
                  <th className="py-3.5 px-3 font-semibold">Monthly Rent</th>
                  <th className="py-3.5 px-3 font-semibold">Joining & Monthly Due</th>
                  <th className="py-3.5 px-3 font-semibold">Remaining</th>
                  <th className="py-3.5 px-3 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {filteredResidents.map(r => {
                  const joinD = r.joiningDate ? new Date(r.joiningDate) : new Date();
                  const expiryD = r.nextMonthlyExpiryDate ? new Date(r.nextMonthlyExpiryDate) : new Date();
                  const daysLeft = r.remainingDays !== undefined ? r.remainingDays : 30;

                  return (
                    <tr key={r._id} className="hover:bg-slate-50 transition">
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-bold flex items-center justify-center shrink-0 border border-indigo-200">
                            {r.name.charAt(0)}
                          </div>
                          <div>
                            <p className="font-bold text-slate-900">{r.name}</p>
                            <p className="text-[10px] text-slate-500">{r.age} yrs • {r.gender} • <span className="text-indigo-600 font-semibold">{r.foodPreference}</span></p>
                          </div>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-bold text-slate-900">Room {r.roomNumber}</span>
                        <span className="block text-[10px] text-slate-500">{r.bedLabel}</span>
                      </td>

                      <td className="py-3 px-3">
                        <p className="text-slate-800 font-mono text-[11px] font-semibold">{r.mobile}</p>
                        <p className="text-[10px] text-slate-400 truncate max-w-[120px]">{r.email}</p>
                      </td>

                      <td className="py-3 px-3">
                        <span className="font-bold text-emerald-600">₹{r.monthlyRent?.toLocaleString('en-IN')}</span>
                        <span className={`block text-[10px] font-semibold ${r.paymentStatus === 'Paid' ? 'text-emerald-700' : 'text-rose-600'}`}>
                          {r.paymentStatus}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        <div className="space-y-0.5">
                          <p className="text-[11px] text-slate-600 font-mono">
                            Joined: <strong className="text-slate-900">{joinD.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</strong>
                          </p>
                          <p className="text-[10px] text-indigo-700 font-mono">
                            Due: <strong>{expiryD.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}</strong>
                          </p>
                        </div>
                      </td>

                      <td className="py-3 px-3">
                        {r.isUnderNotice ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
                            15d Notice Active
                          </span>
                        ) : daysLeft <= 3 ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
                            {daysLeft <= 0 ? 'Expired' : `${daysLeft}d left!`}
                          </span>
                        ) : (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                            {daysLeft} Days Left
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-3">
                        <span
                          className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${
                            r.status === 'Active'
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : r.status === 'On Notice'
                              ? 'bg-amber-50 text-amber-700 border-amber-200'
                              : 'bg-slate-100 text-slate-600 border-slate-200'
                          }`}
                        >
                          {r.status}
                        </span>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleViewDetails(r)}
                            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition"
                            title="View Ledger & Attendance"
                          >
                            <Eye className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleOpenEdit(r)}
                            className="p-1.5 rounded-lg bg-slate-100 text-slate-600 hover:text-slate-900 hover:bg-slate-200 transition"
                            title="Edit Details"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          {r.status !== 'Vacated' && (
                            <button
                              onClick={() => handleRenew(r)}
                              className="p-1.5 rounded-lg bg-indigo-50 text-indigo-700 hover:bg-indigo-600 hover:text-white transition"
                              title="Renew Monthly Cycle (+30 Days)"
                            >
                              <RefreshCw className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {r.status === 'Active' && !r.isUnderNotice && (
                            <button
                              onClick={() => handleOpenNotice(r)}
                              className="p-1.5 rounded-lg bg-amber-50 text-amber-700 hover:bg-amber-600 hover:text-white transition"
                              title="Submit 15-Day Vacate Notice"
                            >
                              <BellRing className="w-3.5 h-3.5" />
                            </button>
                          )}
                          {r.status !== 'Vacated' && (
                            <button
                              onClick={() => handleVacate(r._id, r.name)}
                              className="p-1.5 rounded-lg bg-rose-50 text-rose-600 hover:bg-rose-600 hover:text-white transition"
                              title="Vacate Resident Immediately"
                            >
                              <LogOut className="w-3.5 h-3.5" />
                            </button>
                          )}
                          <button
                            onClick={() => handleDelete(r._id, r.name)}
                            className="p-1.5 rounded-lg bg-slate-100 text-slate-500 hover:text-rose-600 transition"
                            title="Delete Record"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* 15-Day Vacate Notice Modal */}
      {noticeModalOpen && noticeTarget && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">15-Day Vacate Notice</h3>
              </div>
              <button onClick={() => setNoticeModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="p-3 rounded-xl bg-amber-50 border border-amber-200 text-xs text-amber-800 space-y-1">
              <p>Resident: <strong>{noticeTarget.name}</strong> (Room {noticeTarget.roomNumber})</p>
              <p>Initiates official 15-day departure countdown for room settlement.</p>
            </div>

            <form onSubmit={handleSubmitNotice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Notice Reason / Notes</label>
                <textarea
                  rows="3"
                  required
                  value={noticeReason}
                  onChange={(e) => setNoticeReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-amber-500"
                  placeholder="e.g. Job transfer, returning home, course completion..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNoticeModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-md shadow-amber-600/20"
                >
                  Confirm 15-Day Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Add / Edit Resident Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                {editingId ? 'Edit Resident Profile' : 'Add New Resident Check-in'}
              </h3>
              <button onClick={() => setIsModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Full Name</label>
                  <input
                    type="text"
                    required
                    value={formData.name}
                    onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile Number</label>
                  <input
                    type="tel"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Email (Optional)</label>
                  <input
                    type="email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Joining Date</label>
                  <input
                    type="date"
                    required
                    value={formData.joiningDate}
                    onChange={(e) => setFormData({ ...formData, joiningDate: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Age</label>
                  <input
                    type="number"
                    value={formData.age}
                    onChange={(e) => setFormData({ ...formData, age: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Gender</label>
                  <select
                    value={formData.gender}
                    onChange={(e) => setFormData({ ...formData, gender: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Male">Male</option>
                    <option value="Female">Female</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Food Pref</label>
                  <select
                    value={formData.foodPreference}
                    onChange={(e) => setFormData({ ...formData, foodPreference: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  >
                    <option value="Non-Veg">Non-Veg</option>
                    <option value="Veg">Pure Veg</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Room Number</label>
                  <select
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  >
                    {rooms.map(rm => (
                      <option key={rm._id} value={rm.roomNumber}>
                        Room {rm.roomNumber} (Available: {rm.availableBeds})
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Bed Label</label>
                  <input
                    type="text"
                    value={formData.bedLabel}
                    onChange={(e) => setFormData({ ...formData, bedLabel: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                    placeholder="e.g. Bed 1, Bed 2"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Monthly Rent (₹)</label>
                  <input
                    type="number"
                    value={formData.monthlyRent}
                    onChange={(e) => setFormData({ ...formData, monthlyRent: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Security Deposit (₹)</label>
                  <input
                    type="number"
                    value={formData.deposit}
                    onChange={(e) => setFormData({ ...formData, deposit: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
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
                  {editingId ? 'Update Profile' : 'Onboard Resident'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Resident Details Modal */}
      {selectedResident && detailData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-xl space-y-5 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-3 border-b border-slate-100">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 font-bold text-lg flex items-center justify-center">
                  {selectedResident.name.charAt(0)}
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">{selectedResident.name}</h3>
                  <p className="text-xs text-slate-500">
                    Room {selectedResident.roomNumber} ({selectedResident.bedLabel}) • Joining: {new Date(selectedResident.joiningDate).toLocaleDateString()}
                  </p>
                </div>
              </div>
              <button
                onClick={() => setSelectedResident(null)}
                className="p-2 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-800"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Quick Stats Grid */}
            <div className="grid grid-cols-3 gap-2 text-center text-xs">
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[10px]">Monthly Rent</p>
                <p className="font-black text-emerald-600 text-sm mt-0.5">₹{selectedResident.monthlyRent?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[10px]">Security Deposit</p>
                <p className="font-black text-slate-900 text-sm mt-0.5">₹{selectedResident.deposit?.toLocaleString('en-IN')}</p>
              </div>
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200">
                <p className="text-slate-500 text-[10px]">Payment Status</p>
                <p className={`font-bold text-sm mt-0.5 ${selectedResident.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-rose-600'}`}>
                  {selectedResident.paymentStatus}
                </p>
              </div>
            </div>

            {/* Payment History */}
            <div className="space-y-2">
              <p className="text-xs font-bold text-slate-900">Payment Ledger History</p>
              <div className="max-h-40 overflow-y-auto space-y-1.5 pr-1">
                {detailData.payments?.length === 0 ? (
                  <p className="text-[11px] text-slate-400">No payment records yet.</p>
                ) : (
                  detailData.payments?.map(p => (
                    <div key={p._id} className="p-2.5 rounded-xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
                      <div>
                        <p className="font-bold text-slate-900">{p.category} ({p.month})</p>
                        <p className="text-[10px] text-slate-500">{new Date(p.paymentDate).toLocaleDateString()} • {p.paymentMethod}</p>
                      </div>
                      <div className="text-right">
                        <span className="font-bold text-emerald-600">₹{p.amount?.toLocaleString('en-IN')}</span>
                        <span className="block text-[9px] font-semibold text-slate-400">{p.receiptNumber}</span>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
