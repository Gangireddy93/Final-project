import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Bell,
  Plus,
  Trash2,
  Flame,
  Wifi,
  Utensils,
  Clock,
  Wrench,
  Sparkles
} from 'lucide-react';

export default function Notices() {
  const { user } = useAuth();
  const isManagement = ['owner', 'admin', 'manager', 'food_manager'].includes(user?.role);

  const [notices, setNotices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);

  const [formData, setFormData] = useState({
    title: '',
    category: 'Sunday Special',
    content: '',
    priority: 'Normal'
  });

  const fetchNotices = async () => {
    try {
      setLoading(true);
      const res = await api.getNotices();
      setNotices(res.notices || []);
    } catch (err) {
      console.error('Fetch notices error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchNotices();
  }, []);

  const handleOpenAdd = () => {
    setFormData({
      title: '',
      category: 'Sunday Special',
      content: '',
      priority: 'Normal'
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.addNotice(formData);
      setIsModalOpen(false);
      fetchNotices();
      alert('Announcement broadcasted successfully!');
    } catch (err) {
      alert(err.message || 'Failed to create notice.');
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm('Delete this notice?')) return;
    try {
      await api.deleteNotice(id);
      fetchNotices();
    } catch (err) {
      alert(err.message || 'Failed to delete notice.');
    }
  };

  const getCategoryIcon = (category) => {
    switch (category) {
      case 'Sunday Special': return Flame;
      case 'Food & Mess': return Utensils;
      case 'WiFi & Internet': return Wifi;
      case 'Gate Timings': return Clock;
      case 'Maintenance': return Wrench;
      default: return Bell;
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Bell className="w-6 h-6 text-amber-600" />
            Daily Updates & Notice Broadcast Center
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Sunday Specials, Gate timings, food rosters, maintenance notices and curfew alerts
          </p>
        </div>

        {isManagement && (
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            Broadcast New Notice
          </button>
        )}
      </div>

      {/* Notices Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {loading ? (
          <div className="col-span-full text-center py-12 text-xs text-slate-500 font-medium">Loading notices...</div>
        ) : notices.length === 0 ? (
          <div className="col-span-full text-center py-12 bg-white border border-slate-200 rounded-2xl p-6 text-slate-500 text-xs shadow-sm font-medium">
            No notices currently posted.
          </div>
        ) : (
          notices.map(n => {
            const CatIcon = getCategoryIcon(n.category);
            return (
              <div
                key={n._id}
                className="bg-white border border-slate-200 hover:border-slate-300 rounded-3xl p-5 space-y-3.5 shadow-sm transition flex flex-col justify-between"
              >
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <span className="text-[10px] font-bold px-2.5 py-1 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center gap-1.5">
                      <CatIcon className="w-3.5 h-3.5" />
                      {n.category}
                    </span>
                    <span className="text-[11px] text-slate-400 font-medium">
                      {new Date(n.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <h3 className="text-sm font-bold text-slate-900 leading-snug">{n.title}</h3>
                  <p className="text-xs text-slate-600 leading-relaxed whitespace-pre-line font-medium">
                    {n.content}
                  </p>
                </div>

                <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
                  <span>Author: <strong className="text-slate-700">{n.authorRole || 'Owner'}</strong></span>
                  {isManagement && (
                    <button
                      onClick={() => handleDelete(n._id)}
                      className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Delete Notice"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>
            );
          })
        )}
      </div>

      {/* Broadcast Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Broadcast PG Announcement</h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notice Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. 🍗 Grand Sunday Dum Biryani Feast"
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
                    <option value="Sunday Special">Sunday Special</option>
                    <option value="Food & Mess">Food & Mess</option>
                    <option value="WiFi & Internet">WiFi & Internet</option>
                    <option value="Gate Timings">Gate Timings</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="General">General</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Priority</label>
                  <select
                    value={formData.priority}
                    onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
                  >
                    <option value="Normal">Normal</option>
                    <option value="Important">Important</option>
                    <option value="Urgent">Urgent Alert</option>
                  </select>
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Notice Content</label>
                <textarea
                  rows="3"
                  required
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                  placeholder="Write message for residents..."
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
                  Publish Announcement
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
