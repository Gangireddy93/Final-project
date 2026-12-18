import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  UtensilsCrossed,
  Clock,
  Sparkles,
  Edit,
  RotateCcw,
  CheckCircle,
  Flame,
  Send,
  Eye,
  Calendar,
  X
} from 'lucide-react';

export default function WeeklyMenu() {
  const { user } = useAuth();
  const isManagement = ['owner', 'admin', 'food_manager', 'manager'].includes(user?.role);

  const [menu, setMenu] = useState(null);
  const [loading, setLoading] = useState(true);
  const [activeDay, setActiveDay] = useState('Monday');
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editingDayData, setEditingDayData] = useState(null);
  const [statusMsg, setStatusMsg] = useState('');

  const fetchMenu = async () => {
    try {
      setLoading(true);
      const res = await api.getWeeklyMenu();
      setMenu(res.menu);
    } catch (err) {
      console.error('Fetch weekly menu error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMenu();
  }, []);

  const handleTogglePublish = async () => {
    try {
      const nextPublished = !menu?.isPublished;
      const res = await api.updateWeeklyMenu({ isPublished: nextPublished });
      setMenu(res.menu);
      setStatusMsg(res.message);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to toggle publish status.');
    }
  };

  const handleResetDefaults = async () => {
    if (!window.confirm('Reset the weekly menu to standard chef presets?')) return;
    try {
      const res = await api.resetWeeklyMenu();
      setMenu(res.menu);
      setStatusMsg(res.message);
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to reset menu.');
    }
  };

  const handleOpenEditDay = (dayObj) => {
    setEditingDayData({
      ...dayObj,
      breakfastTiming: dayObj.breakfastTiming || '07:30 AM - 09:30 AM',
      lunchTiming: dayObj.lunchTiming || '12:30 PM - 02:30 PM',
      dinnerTiming: dayObj.dinnerTiming || '07:30 PM - 10:00 PM'
    });
    setEditModalOpen(true);
  };

  const handleSaveDay = async (e) => {
    e.preventDefault();
    try {
      const updatedDays = menu.days.map(d => (d.day === editingDayData.day ? editingDayData : d));
      const res = await api.updateWeeklyMenu({ days: updatedDays });
      setMenu(res.menu);
      setEditModalOpen(false);
      setStatusMsg(`Food menu and timings for ${editingDayData.day} updated!`);
      setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      alert(err.message || 'Failed to update day menu.');
    }
  };

  const daysList = ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'];
  const currentDayData = menu?.days?.find(d => d.day === activeDay) || menu?.days?.[0];

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Alert */}
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Header & Publishing Controls */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <UtensilsCrossed className="w-6 h-6 text-amber-500" />
              Weekly Food Menu & Timings
            </h2>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                menu?.isPublished
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : 'bg-amber-50 text-amber-700 border-amber-200'
              }`}
            >
              {menu?.isPublished ? 'Live & Published to Residents' : 'Draft Mode'}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            PG Owner & Cook Controls: Edit daily meals and adjust Breakfast, Lunch & Dinner timings
          </p>
        </div>

        {isManagement && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={handleTogglePublish}
              className={`px-3.5 py-2 rounded-xl text-xs font-bold transition flex items-center gap-1.5 shadow-xs ${
                menu?.isPublished
                  ? 'bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200'
                  : 'bg-emerald-600 hover:bg-emerald-500 text-white'
              }`}
            >
              <Send className="w-3.5 h-3.5" />
              {menu?.isPublished ? 'Unpublish Menu' : 'Publish to Tenants'}
            </button>
            <button
              onClick={handleResetDefaults}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700 transition flex items-center gap-1.5 border border-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              Reset Standard Presets
            </button>
          </div>
        )}
      </div>

      {/* 7-Day Day Selector Strip */}
      <div className="flex items-center gap-2 overflow-x-auto pb-1">
        {daysList.map(day => {
          const isActive = activeDay === day;
          return (
            <button
              key={day}
              onClick={() => setActiveDay(day)}
              className={`px-4 py-2.5 rounded-2xl text-xs font-bold transition-all whitespace-nowrap flex items-center gap-1.5 ${
                isActive
                  ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                  : 'bg-white text-slate-600 hover:text-slate-900 border border-slate-200 hover:bg-slate-50 shadow-xs'
              }`}
            >
              {day === 'Sunday' && <Flame className="w-3.5 h-3.5 text-amber-400" />}
              <span>{day}</span>
              {day === 'Sunday' && (
                <span className={`text-[9px] font-bold px-1.5 py-0.2 rounded-full ${isActive ? 'bg-indigo-700 text-white' : 'bg-rose-50 text-rose-600 border border-rose-200'}`}>
                  Feast
                </span>
              )}
            </button>
          );
        })}
      </div>

      {/* Active Day Detail Display Card */}
      {currentDayData && (
        <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-4 border-b border-slate-100">
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-900">{currentDayData.day}'s Curated Menu</h3>
                {currentDayData.specialNote && (
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-700 border border-amber-200">
                    ⭐ {currentDayData.specialNote}
                  </span>
                )}
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                Fresh ingredients prepared daily • Verified nutritious hostel diet
              </p>
            </div>

            {isManagement && (
              <button
                onClick={() => handleOpenEditDay(currentDayData)}
                className="px-4 py-2 rounded-xl bg-indigo-50 hover:bg-indigo-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition flex items-center gap-1.5 self-start sm:self-auto shadow-xs"
              >
                <Edit className="w-3.5 h-3.5" />
                Edit Items & Timings
              </button>
            )}
          </div>

          {/* Three Meal Sessions Grid with prominent editable timings */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {/* Breakfast */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-amber-700 uppercase tracking-wider text-[11px]">
                  🍳 Breakfast
                </span>
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  <Clock className="w-3 h-3 text-amber-500" />
                  {currentDayData.breakfastTiming || '07:30 AM - 09:30 AM'}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-relaxed min-h-[44px]">
                {currentDayData.breakfast}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span>Serving: Hot & Unlimited</span>
                <span className="text-indigo-600 font-semibold">Chutney & Sambar</span>
              </div>
            </div>

            {/* Lunch */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-blue-700 uppercase tracking-wider text-[11px]">
                  🍛 Lunch
                </span>
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  <Clock className="w-3 h-3 text-blue-500" />
                  {currentDayData.lunchTiming || '12:30 PM - 02:30 PM'}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-relaxed min-h-[44px]">
                {currentDayData.lunch}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span>South / North Meals</span>
                <span className="text-emerald-600 font-semibold">Fresh Curd & Papad</span>
              </div>
            </div>

            {/* Dinner */}
            <div className="bg-slate-50 border border-slate-200 rounded-2xl p-5 space-y-3 relative overflow-hidden">
              <div className="flex items-center justify-between text-xs">
                <span className="font-bold text-indigo-700 uppercase tracking-wider text-[11px]">
                  🍽️ Dinner
                </span>
                <span className="flex items-center gap-1 text-[11px] font-mono font-bold text-slate-600 bg-white px-2 py-0.5 rounded-md border border-slate-200">
                  <Clock className="w-3 h-3 text-indigo-500" />
                  {currentDayData.dinnerTiming || '07:30 PM - 10:00 PM'}
                </span>
              </div>
              <p className="text-sm font-bold text-slate-900 leading-relaxed min-h-[44px]">
                {currentDayData.dinner}
              </p>
              <div className="pt-2 border-t border-slate-200 flex items-center justify-between text-[11px] text-slate-500">
                <span>Phulka Chapati & Rice</span>
                <span className="text-indigo-600 font-semibold">Warm Milk</span>
              </div>
            </div>
          </div>

          {/* Sunday Grand Feast Dual Options */}
          {currentDayData.day === 'Sunday' && (
            <div className="p-5 rounded-2xl bg-gradient-to-r from-rose-50 via-amber-50 to-orange-50 border border-rose-200 space-y-3">
              <div className="flex items-center gap-2">
                <Flame className="w-5 h-5 text-rose-600" />
                <h4 className="text-sm font-bold text-slate-900">Sunday Grand Feast Dual Options</h4>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div className="p-3.5 rounded-xl bg-white border border-rose-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase text-rose-600 mb-1">🍗 Non-Veg Special</p>
                  <p className="font-bold text-slate-900 text-sm">
                    {currentDayData.sundaySpecial?.nonVeg || 'Hyderabadi Chicken Dum Biryani & Chicken Curry'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">Mirchi Ka Salan, Onion Raitha & Gulab Jamun</p>
                </div>
                <div className="p-3.5 rounded-xl bg-white border border-emerald-200 shadow-xs">
                  <p className="text-[10px] font-bold uppercase text-emerald-600 mb-1">🥬 Veg Special</p>
                  <p className="font-bold text-slate-900 text-sm">
                    {currentDayData.sundaySpecial?.veg || 'Royal Shahi Paneer Dum Biryani & Paneer Butter Masala'}
                  </p>
                  <p className="text-[11px] text-slate-500 mt-1">Mirchi Ka Salan, Veg Raitha & Gulab Jamun</p>
                </div>
              </div>
            </div>
          )}
        </div>
      )}

      {/* 7-Day Matrix Table View */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 bg-slate-50/80">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700">
            Complete 7-Day Food & Timing Matrix
          </h3>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                <th className="py-3 px-4 font-semibold w-28">Day</th>
                <th className="py-3 px-4 font-semibold">Breakfast (Timing & Items)</th>
                <th className="py-3 px-4 font-semibold">Lunch (Timing & Items)</th>
                <th className="py-3 px-4 font-semibold">Dinner (Timing & Items)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {menu?.days?.map(d => (
                <tr
                  key={d.day}
                  onClick={() => setActiveDay(d.day)}
                  className={`cursor-pointer transition ${activeDay === d.day ? 'bg-indigo-50/80 font-medium' : 'hover:bg-slate-50'}`}
                >
                  <td className="py-3 px-4 font-bold text-slate-900">
                    {d.day}
                    {d.day === 'Sunday' && <Flame className="w-3.5 h-3.5 text-rose-500 inline ml-1" />}
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono text-amber-700 font-bold block">{d.breakfastTiming}</span>
                    <span className="text-slate-800">{d.breakfast}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono text-blue-700 font-bold block">{d.lunchTiming}</span>
                    <span className="text-slate-800">{d.lunch}</span>
                  </td>
                  <td className="py-3 px-4">
                    <span className="text-[10px] font-mono text-indigo-700 font-bold block">{d.dinnerTiming}</span>
                    <span className="text-slate-800">{d.dinner}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      {/* Edit Day Menu & Timings Modal */}
      {editModalOpen && editingDayData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in overflow-y-auto">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-lg space-y-4 shadow-2xl my-8">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">
                Edit {editingDayData.day} Food Menu & Meal Timings
              </h3>
              <button onClick={() => setEditModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveDay} className="space-y-3.5">
              {/* Breakfast Section */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-amber-700">🍳 Breakfast Items</label>
                  <span className="text-[10px] text-slate-500 font-semibold">Morning Session</span>
                </div>
                <input
                  type="text"
                  required
                  value={editingDayData.breakfast}
                  onChange={(e) => setEditingDayData({ ...editingDayData, breakfast: e.target.value })}
                  placeholder="e.g. Idly, Vada, Sambar & Tea"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Breakfast Timing</label>
                  <input
                    type="text"
                    required
                    value={editingDayData.breakfastTiming}
                    onChange={(e) => setEditingDayData({ ...editingDayData, breakfastTiming: e.target.value })}
                    placeholder="e.g. 07:30 AM - 09:30 AM"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:border-amber-500"
                  />
                </div>
              </div>

              {/* Lunch Section */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-blue-700">🍛 Lunch Items</label>
                  <span className="text-[10px] text-slate-500 font-semibold">Afternoon Session</span>
                </div>
                <input
                  type="text"
                  required
                  value={editingDayData.lunch}
                  onChange={(e) => setEditingDayData({ ...editingDayData, lunch: e.target.value })}
                  placeholder="e.g. Steamed Rice, Dal, Veg Curry & Curd"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-blue-500"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Lunch Timing</label>
                  <input
                    type="text"
                    required
                    value={editingDayData.lunchTiming}
                    onChange={(e) => setEditingDayData({ ...editingDayData, lunchTiming: e.target.value })}
                    placeholder="e.g. 12:30 PM - 02:30 PM"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:border-blue-500"
                  />
                </div>
              </div>

              {/* Dinner Section */}
              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <div className="flex items-center justify-between">
                  <label className="text-xs font-bold text-indigo-700">🍽️ Dinner Items</label>
                  <span className="text-[10px] text-slate-500 font-semibold">Night Session</span>
                </div>
                <input
                  type="text"
                  required
                  value={editingDayData.dinner}
                  onChange={(e) => setEditingDayData({ ...editingDayData, dinner: e.target.value })}
                  placeholder="e.g. Chapati, Paneer Curry, Rice & Milk"
                  className="w-full px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500"
                />
                <div>
                  <label className="block text-[11px] font-semibold text-slate-600 mb-0.5">Dinner Timing</label>
                  <input
                    type="text"
                    required
                    value={editingDayData.dinnerTiming}
                    onChange={(e) => setEditingDayData({ ...editingDayData, dinnerTiming: e.target.value })}
                    placeholder="e.g. 07:30 PM - 10:00 PM"
                    className="w-full px-3 py-1.5 bg-white border border-slate-200 rounded-xl text-xs font-mono text-slate-800 focus:outline-none focus:border-indigo-500"
                  />
                </div>
              </div>

              {/* Special Note */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Chef Note / Special Highlights</label>
                <input
                  type="text"
                  value={editingDayData.specialNote || ''}
                  onChange={(e) => setEditingDayData({ ...editingDayData, specialNote: e.target.value })}
                  placeholder="e.g. Sweet Payasam with Dinner"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-500"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs"
                >
                  Save Timings & Menu
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
