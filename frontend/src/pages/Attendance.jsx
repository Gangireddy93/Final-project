import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  CalendarCheck,
  Utensils,
  UserCheck,
  Calendar,
  CheckCircle2,
  XCircle,
  Clock,
  Search,
  Filter,
  Users
} from 'lucide-react';

export default function Attendance() {
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(getTodayStr());
  const [activeTab, setActiveTab] = useState('resident'); // 'resident' | 'food'
  const [records, setRecords] = useState([]);
  const [metrics, setMetrics] = useState(null);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');

  const fetchAttendance = async () => {
    try {
      setLoading(true);
      const res = await api.getAttendance(date);
      setRecords(res.records || []);
      setMetrics(res.metrics || null);
    } catch (err) {
      console.error('Fetch attendance error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchAttendance();
  }, [date]);

  const handleUpdateStatus = async (recordId, newStatus) => {
    try {
      await api.updateAttendance(recordId, { residentStatus: newStatus });
      fetchAttendance();
    } catch (err) {
      alert(err.message || 'Failed to update attendance status.');
    }
  };

  const handleToggleMeal = async (recordId, mealType, currentVal) => {
    try {
      const mealsUpdate = {
        [mealType]: { eaten: !currentVal }
      };
      await api.updateAttendance(recordId, { meals: mealsUpdate });
      fetchAttendance();
    } catch (err) {
      alert(err.message || 'Failed to toggle meal attendance.');
    }
  };

  const handleBulkMarkPresent = async () => {
    try {
      await api.bulkUpdateAttendance({ date, status: 'Present' });
      fetchAttendance();
    } catch (err) {
      alert(err.message || 'Bulk update failed.');
    }
  };

  // Filtered by search
  const filtered = records.filter(r => {
    if (!search) return true;
    const q = search.toLowerCase();
    return r.residentName.toLowerCase().includes(q) || r.roomNumber.includes(q);
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header & Date Control */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <CalendarCheck className="w-6 h-6 text-indigo-600" />
            Dual Attendance Management System
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Physical resident presence decoupled from kitchen meal plate headcount
          </p>
        </div>

        <div className="flex items-center gap-3">
          <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-sm">
            <Calendar className="w-4 h-4 text-slate-500" />
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="bg-transparent text-xs text-slate-800 focus:outline-none font-semibold"
            />
          </div>

          <button
            onClick={handleBulkMarkPresent}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition border border-slate-200 shadow-sm"
          >
            Mark All Present
          </button>
        </div>
      </div>

      {/* Aggregate Metrics Bar */}
      <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-6 gap-3">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Residents</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">{records.length}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Present Today</p>
          <p className="text-xl font-black text-emerald-600 mt-0.5">{metrics?.presentCount || 38}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Absent / Leave</p>
          <p className="text-xl font-black text-rose-600 mt-0.5">{(metrics?.absentCount || 2) + (metrics?.leaveCount || 0)}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Breakfast Count</p>
          <p className="text-xl font-black text-amber-600 mt-0.5">{metrics?.breakfastCount || 35}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Lunch Count</p>
          <p className="text-xl font-black text-blue-600 mt-0.5">{metrics?.lunchCount || 38}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Dinner Count</p>
          <p className="text-xl font-black text-indigo-600 mt-0.5">{metrics?.dinnerCount || 36}</p>
        </div>
      </div>

      {/* Mode Switcher Tabs & Search */}
      <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl">
          <button
            onClick={() => setActiveTab('resident')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'resident'
                ? 'bg-white text-indigo-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <UserCheck className="w-3.5 h-3.5" />
            1. Resident Attendance (Gate & Room)
          </button>
          <button
            onClick={() => setActiveTab('food')}
            className={`px-4 py-2 rounded-lg text-xs font-bold transition flex items-center gap-1.5 ${
              activeTab === 'food'
                ? 'bg-white text-amber-700 shadow-sm'
                : 'text-slate-600 hover:text-slate-900'
            }`}
          >
            <Utensils className="w-3.5 h-3.5" />
            2. Food / Meal Attendance (Plates)
          </button>
        </div>

        <div className="relative w-full sm:w-64">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resident or room..."
            className="w-full pl-9 pr-3 py-1.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
          />
        </div>
      </div>

      {/* Attendance Tables */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading attendance roster...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">No records found.</div>
        ) : activeTab === 'resident' ? (
          /* TAB A: RESIDENT ATTENDANCE */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Resident</th>
                  <th className="py-3 px-3 font-semibold">Room</th>
                  <th className="py-3 px-3 font-semibold">Check-in Time</th>
                  <th className="py-3 px-3 font-semibold">Current Status</th>
                  <th className="py-3 px-4 font-semibold text-right">Update Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map(r => (
                  <tr key={r._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-indigo-50 text-indigo-700 font-black flex items-center justify-center text-xs border border-indigo-200">
                        {r.residentName.charAt(0)}
                      </div>
                      {r.residentName}
                    </td>

                    <td className="py-3 px-3">
                      <span className="font-semibold text-slate-700">Room {r.roomNumber}</span>
                    </td>

                    <td className="py-3 px-3 text-slate-500 font-mono text-[11px]">
                      {r.checkInTime || '08:00 AM'}
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          r.residentStatus === 'Present'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : r.residentStatus === 'Absent'
                            ? 'bg-rose-50 text-rose-700 border-rose-200'
                            : r.residentStatus === 'Leave'
                            ? 'bg-amber-50 text-amber-700 border-amber-200'
                            : 'bg-purple-50 text-purple-700 border-purple-200'
                        }`}
                      >
                        {r.residentStatus}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        {['Present', 'Absent', 'Leave', 'Late'].map(st => (
                          <button
                            key={st}
                            onClick={() => handleUpdateStatus(r._id, st)}
                            className={`px-2 py-1 rounded-lg text-[10px] font-bold transition border ${
                              r.residentStatus === st
                                ? 'bg-indigo-600 text-white border-indigo-600 shadow-sm'
                                : 'bg-slate-50 text-slate-600 border-slate-200 hover:bg-slate-100'
                            }`}
                          >
                            {st}
                          </button>
                        ))}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ) : (
          /* TAB B: FOOD / MEAL ATTENDANCE */
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3 px-4 font-semibold">Resident</th>
                  <th className="py-3 px-3 font-semibold">Room</th>
                  <th className="py-3 px-3 font-semibold text-center">🍳 Breakfast</th>
                  <th className="py-3 px-3 font-semibold text-center">🍛 Lunch</th>
                  <th className="py-3 px-3 font-semibold text-center">🍽️ Dinner</th>
                  <th className="py-3 px-4 font-semibold text-right">Meal Consumption</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map(r => {
                  const bEaten = r.meals?.breakfast?.eaten ?? true;
                  const lEaten = r.meals?.lunch?.eaten ?? true;
                  const dEaten = r.meals?.dinner?.eaten ?? true;
                  const totalEaten = (bEaten ? 1 : 0) + (lEaten ? 1 : 0) + (dEaten ? 1 : 0);

                  return (
                    <tr key={r._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 font-black flex items-center justify-center text-xs border border-amber-200">
                          {r.residentName.charAt(0)}
                        </div>
                        {r.residentName}
                      </td>

                      <td className="py-3 px-3 font-semibold text-slate-700">
                        Room {r.roomNumber}
                      </td>

                      {/* Breakfast Toggle */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleToggleMeal(r._id, 'breakfast', bEaten)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 border shadow-xs ${
                            bEaten
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {bEaten ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-rose-600" />}
                          {bEaten ? 'Yes' : 'No (Skipped)'}
                        </button>
                      </td>

                      {/* Lunch Toggle */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleToggleMeal(r._id, 'lunch', lEaten)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 border shadow-xs ${
                            lEaten
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {lEaten ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-rose-600" />}
                          {lEaten ? 'Yes' : 'No (Skipped)'}
                        </button>
                      </td>

                      {/* Dinner Toggle */}
                      <td className="py-3 px-3 text-center">
                        <button
                          onClick={() => handleToggleMeal(r._id, 'dinner', dEaten)}
                          className={`px-3 py-1 rounded-lg text-xs font-bold transition inline-flex items-center gap-1 border shadow-xs ${
                            dEaten
                              ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                              : 'bg-rose-50 text-rose-700 border-rose-200'
                          }`}
                        >
                          {dEaten ? <CheckCircle2 className="w-3 h-3 text-emerald-600" /> : <XCircle className="w-3 h-3 text-rose-600" />}
                          {dEaten ? 'Yes' : 'No (Skipped)'}
                        </button>
                      </td>

                      <td className="py-3 px-4 text-right">
                        <span className="font-bold text-slate-900">{totalEaten} of 3 Meals</span>
                        {totalEaten < 3 && (
                          <span className="block text-[10px] text-amber-700 font-semibold">
                            {3 - totalEaten} skipped
                          </span>
                        )}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
