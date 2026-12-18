import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  AlertCircle,
  Plus,
  CheckCircle2,
  Clock,
  Wrench,
  Search,
  Filter,
  User,
  ShieldAlert
} from 'lucide-react';

export default function Complaints() {
  const { user } = useAuth();
  const isManagement = ['owner', 'admin', 'manager', 'maintenance'].includes(user?.role);

  const [complaints, setComplaints] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [categoryFilter, setCategoryFilter] = useState('all');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    category: 'WiFi',
    priority: 'Medium',
    description: '',
    roomNumber: '101'
  });

  const fetchComplaints = async () => {
    try {
      setLoading(true);
      const res = await api.getComplaints({
        status: statusFilter !== 'all' ? statusFilter : undefined,
        category: categoryFilter !== 'all' ? categoryFilter : undefined
      });
      setComplaints(res.complaints || []);
      setStats(res.stats || null);
    } catch (err) {
      console.error('Fetch complaints error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchComplaints();
  }, [statusFilter, categoryFilter]);

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      category: 'WiFi',
      priority: 'Medium',
      description: '',
      roomNumber: user?.residentDetails?.roomNumber || '101'
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.addComplaint(formData);
      setIsModalOpen(false);
      fetchComplaints();
      alert('Complaint ticket registered successfully!');
    } catch (err) {
      alert(err.message || 'Failed to submit complaint.');
    }
  };

  const handleUpdateStatus = async (id, newStatus) => {
    try {
      await api.updateComplaint(id, { status: newStatus });
      fetchComplaints();
    } catch (err) {
      alert(err.message || 'Failed to update complaint.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <AlertCircle className="w-6 h-6 text-amber-600" />
            Resident Complaints & Maintenance Desk
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track repairs, plumbing, electrical, WiFi and cleaning tickets in real time
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Register Complaint Ticket
        </button>
      </div>

      {/* Aggregate Stats */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Tickets</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">{complaints.length}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Pending Attention</p>
          <p className="text-xl font-black text-amber-600 mt-0.5">{stats?.pending || 1}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Under Processing</p>
          <p className="text-xl font-black text-blue-600 mt-0.5">{stats?.processing || 1}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Resolved / Completed</p>
          <p className="text-xl font-black text-emerald-600 mt-0.5">{stats?.completed || 1}</p>
        </div>
      </div>

      {/* Filter Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center gap-3">
        <select
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
        >
          <option value="all">All Ticket Statuses</option>
          <option value="Pending">⏳ Pending</option>
          <option value="Processing">⚙️ In Processing</option>
          <option value="Completed">✅ Completed</option>
        </select>

        <select
          value={categoryFilter}
          onChange={(e) => setCategoryFilter(e.target.value)}
          className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
        >
          <option value="all">All Service Categories</option>
          <option value="WiFi">WiFi & Internet</option>
          <option value="Electricity">Electricity & Fans</option>
          <option value="Water">Water & Plumbing</option>
          <option value="Food">Food & Mess</option>
          <option value="Cleaning">Cleaning & Housekeeping</option>
          <option value="Room Maintenance">Room Maintenance</option>
        </select>
      </div>

      {/* Complaints List */}
      <div className="space-y-3">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading complaints...</div>
        ) : complaints.length === 0 ? (
          <div className="text-center py-12 bg-white border border-slate-200 rounded-2xl p-6 text-slate-500 text-xs shadow-sm font-medium">
            No complaints currently open. Everything is running smoothly!
          </div>
        ) : (
          complaints.map(c => (
            <div
              key={c._id}
              className="p-5 rounded-2xl bg-white border border-slate-200 shadow-sm space-y-3 hover:border-slate-300 transition"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div className="flex items-center gap-2.5">
                  <span
                    className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                      c.priority === 'High'
                        ? 'bg-rose-50 text-rose-700 border-rose-200'
                        : c.priority === 'Medium'
                        ? 'bg-amber-50 text-amber-700 border-amber-200'
                        : 'bg-blue-50 text-blue-700 border-blue-200'
                    }`}
                  >
                    {c.priority} Priority
                  </span>
                  <span className="text-xs font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                    {c.category}
                  </span>
                  <span className="text-xs text-slate-500 font-medium">
                    Room {c.roomNumber} • {c.residentName}
                  </span>
                </div>

                <div className="flex items-center gap-2">
                  <span
                    className={`text-xs font-bold px-2.5 py-0.5 rounded-full border ${
                      c.status === 'Completed'
                        ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                        : c.status === 'Processing'
                        ? 'bg-blue-50 text-blue-700 border-blue-200'
                        : 'bg-amber-50 text-amber-700 border-amber-200'
                    }`}
                  >
                    {c.status}
                  </span>

                  {isManagement && (
                    <select
                      value={c.status}
                      onChange={(e) => handleUpdateStatus(c._id, e.target.value)}
                      className="px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-800 shadow-sm font-medium"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Processing">Processing</option>
                      <option value="Completed">Completed</option>
                    </select>
                  )}
                </div>
              </div>

              <div>
                <h4 className="text-sm font-bold text-slate-900">{c.title}</h4>
                <p className="text-xs text-slate-600 mt-1 leading-relaxed">{c.description}</p>
              </div>

              <div className="pt-2 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                <span>Assigned: <strong className="text-slate-700">{c.assignedEmployee || 'Unassigned'}</strong></span>
                <span>Raised: {new Date(c.createdAt).toLocaleDateString()}</span>
              </div>
            </div>
          ))
        )}
      </div>

      {/* Add Complaint Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Register Maintenance Complaint</h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Issue Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. WiFi not connecting / Tap leaking"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
                  >
                    <option value="WiFi">WiFi</option>
                    <option value="Electricity">Electricity</option>
                    <option value="Water">Water</option>
                    <option value="Food">Food</option>
                    <option value="Cleaning">Cleaning</option>
                    <option value="Room Maintenance">Room Maintenance</option>
                    <option value="Other">Other</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
                  >
                    <option value="Low">Low</option>
                    <option value="Medium">Medium</option>
                    <option value="High">High (Urgent)</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Detailed Description</label>
                <textarea
                  rows="3"
                  required
                  value={formData.description}
                  onChange={(e) => setFormData({ ...formData, description: e.target.value })}
                  placeholder="Describe the problem in detail..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm resize-none"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition"
                >
                  Submit Ticket
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
