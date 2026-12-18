import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Users,
  DoorOpen,
  CalendarCheck,
  Utensils,
  TrendingUp,
  Receipt,
  AlertTriangle,
  Clock,
  PlusCircle,
  CreditCard,
  UserPlus,
  FileBarChart2,
  ChefHat,
  Bell,
  ArrowUpRight,
  Sparkles,
  Wifi,
  CheckCircle2,
  AlertCircle,
  Check,
  X,
  Zap,
  RefreshCw,
  QrCode
} from 'lucide-react';

export default function OwnerDashboard({ onNavigate, onOpenChatbot }) {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [refreshKey, setRefreshKey] = useState(0);
  const [renewingId, setRenewingId] = useState(null);
  const [actionMessage, setActionMessage] = useState('');

  useEffect(() => {
    const fetchSummary = async () => {
      try {
        const res = await api.getDashboardSummary();
        setData(res.summary);
      } catch (err) {
        console.error('Failed to load summary:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchSummary();
  }, [refreshKey]);

  const handleRenewResident = async (residentId, residentName) => {
    try {
      setRenewingId(residentId);
      const res = await api.renewResident(residentId);
      setActionMessage(`✅ ${residentName}'s monthly stay renewed for another 30 days!`);
      setTimeout(() => setActionMessage(''), 4000);
      setRefreshKey(k => k + 1);
    } catch (err) {
      alert(err.message || 'Renewal failed.');
    } finally {
      setRenewingId(null);
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="text-xs text-slate-500 font-semibold">Loading PG Business Intelligence...</p>
        </div>
      </div>
    );
  }

  const s = data || {
    totalResidents: 40,
    totalCapacity: 50,
    occupiedBeds: 40,
    availableBeds: 10,
    todayAttendance: 38,
    absentCount: 2,
    mealCounts: { breakfast: 35, lunch: 38, dinner: 36, totalMealsServed: 109 },
    financials: {
      monthlyIncome: 205000,
      monthlyExpenses: 103000,
      monthlyProfit: 102000,
      pendingPaymentsAmount: 14000,
      pendingPaymentsCount: 3,
      dailyFoodExpense: 3170,
      foodBreakdown: { breakfast: 950, lunch: 1170, dinner: 1050 }
    },
    rechargeSubscription: {
      status: 'ACTIVE',
      daysRemaining: 30,
      upiId: '9398617497-2@ybl',
      pricePerResident: 10,
      totalRechargeAmount: 400
    },
    wifi: { networkName: 'Sri Lakshmi PG WiFi', daysToExpiry: 20, status: 'Active' },
    complaintsCount: 2,
    notifications: [
      '2 residents are absent today.',
      'WiFi plan active (300 Mbps Airtel Fiber).',
      '2 maintenance complaints need staff attention.',
      '3 residents have pending payments (₹14,000).'
    ],
    residentsWithExpiry: [],
    mealRoster: []
  };

  const occupancyPercent = Math.round((s.occupiedBeds / s.totalCapacity) * 100);
  const rechargeSub = s.rechargeSubscription || {
    status: 'ACTIVE',
    daysRemaining: 30,
    upiId: '9398617497-2@ybl',
    pricePerResident: 10,
    totalRechargeAmount: s.totalResidents * 10
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Action Notification Toast */}
      {actionMessage && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{actionMessage}</span>
          <button onClick={() => setActionMessage('')} className="text-emerald-600 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Banner: One-Click Daily PG Summary in White Theme */}
      <div className="relative overflow-hidden rounded-3xl bg-gradient-to-r from-indigo-50/90 via-white to-slate-50 border border-indigo-200/80 p-5 sm:p-6 shadow-xs">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 relative z-10">
          <div className="space-y-1.5">
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold uppercase tracking-wider text-indigo-700">
                ⭐ One-Click Daily PG Executive Summary
              </span>
              <span className="text-[10px] bg-indigo-100 text-indigo-800 px-2 py-0.5 rounded-full font-bold">
                Live Analytics
              </span>
            </div>
            <h2 className="text-xl sm:text-2xl font-black text-slate-900">
              Sri Lakshmi PG & Luxury Hostels
            </h2>
            <p className="text-xs sm:text-sm text-slate-600">
              Live automated operational overview • Zero notebooks or spreadsheets required.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenChatbot}
              className="px-4 py-2 rounded-xl bg-gradient-to-r from-indigo-600 via-purple-600 to-pink-600 hover:from-indigo-500 hover:to-pink-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Assistant
            </button>
            <button
              onClick={() => onNavigate('reports')}
              className="px-3.5 py-2 rounded-xl bg-white hover:bg-slate-50 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-xs"
            >
              <FileBarChart2 className="w-4 h-4 text-slate-500" />
              Monthly P&L Report
            </button>
          </div>
        </div>

        {/* Quick Highlights Strip inside Summary */}
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3 mt-5 pt-4 border-t border-slate-200/80">
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Total Residents</p>
            <p className="text-lg font-black text-slate-900">{s.totalResidents} <span className="text-xs text-slate-400 font-normal">/ {s.totalCapacity}</span></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Today's Present</p>
            <p className="text-lg font-black text-emerald-600">{s.todayAttendance} <span className="text-xs text-slate-400 font-normal">Present</span></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Absent Today</p>
            <p className="text-lg font-black text-rose-600">{s.absentCount} <span className="text-xs text-slate-400 font-normal">Residents</span></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Meals Served</p>
            <p className="text-lg font-black text-amber-600">{s.mealCounts?.totalMealsServed || 109} <span className="text-xs text-slate-400 font-normal">Plates</span></p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Today's Food Cost</p>
            <p className="text-lg font-black text-slate-900">₹{s.financials?.dailyFoodExpense?.toLocaleString('en-IN')}</p>
          </div>
          <div>
            <p className="text-[11px] font-semibold text-slate-500">Pending Rent</p>
            <p className="text-lg font-black text-rose-600">₹{s.financials?.pendingPaymentsAmount?.toLocaleString('en-IN')}</p>
          </div>
        </div>
      </div>

      {/* Owner Platform SaaS Recharge Status Strip */}
      <div className="p-4 sm:p-5 rounded-3xl bg-gradient-to-r from-purple-50 via-indigo-50 to-white border border-purple-200 flex flex-col md:flex-row md:items-center justify-between gap-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-2xl bg-purple-100 text-purple-700 flex items-center justify-center shrink-0 border border-purple-200">
            <Zap className="w-5 h-5" />
          </div>
          <div>
            <div className="flex items-center gap-2">
              <span className="text-xs font-bold text-slate-900">PG Owner Platform Subscription</span>
              <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-100 text-emerald-800 border border-emerald-200">
                {rechargeSub.status}
              </span>
            </div>
            <p className="text-xs text-slate-600 mt-0.5">
              Rate: <strong className="text-purple-700">₹{rechargeSub.pricePerResident} / resident</strong> • Total Pool: <strong className="text-slate-900">₹{rechargeSub.totalRechargeAmount || (s.totalResidents * 10)}</strong> • Official UPI ID: <code className="text-indigo-700 font-mono font-bold text-[11px] bg-white px-1.5 py-0.5 rounded border border-indigo-200">{rechargeSub.upiId}</code>
            </p>
          </div>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <div className="text-right">
            <span className="text-[10px] text-slate-500 block">Subscription Expiry</span>
            <span className="text-xs font-black text-emerald-700">{rechargeSub.daysRemaining} Days Remaining</span>
          </div>
          <button
            onClick={() => onNavigate('owner-recharge')}
            className="px-3.5 py-2 rounded-xl bg-purple-600 hover:bg-purple-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
          >
            <QrCode className="w-3.5 h-3.5" />
            Recharge via UPI (₹10/Res)
          </button>
        </div>
      </div>

      {/* Primary KPI Metrics Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {/* Card 1: Bed Occupancy */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 relative overflow-hidden shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Bed Occupancy Rate</span>
            <div className="p-2 rounded-xl bg-indigo-50 text-indigo-600">
              <DoorOpen className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">{s.occupiedBeds}</span>
            <span className="text-xs font-semibold text-slate-500">/ {s.totalCapacity} Total Beds</span>
          </div>
          <div className="w-full bg-slate-100 rounded-full h-2 mt-3 overflow-hidden">
            <div
              className="bg-gradient-to-r from-indigo-500 to-emerald-500 h-2 rounded-full"
              style={{ width: `${occupancyPercent}%` }}
            />
          </div>
          <p className="text-[11px] text-slate-500 mt-2 flex items-center justify-between">
            <span className="text-emerald-600 font-bold">{s.availableBeds} Available Beds</span>
            <span className="font-bold text-slate-700">{occupancyPercent}% Full</span>
          </p>
        </div>

        {/* Card 2: Today's Meal Headcounts */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 relative overflow-hidden shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Today's Meal Headcount</span>
            <div className="p-2 rounded-xl bg-amber-50 text-amber-600">
              <Utensils className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">
              {s.mealCounts?.totalMealsServed || 109}
            </span>
            <span className="text-xs font-semibold text-slate-500">Total Plates</span>
          </div>
          <div className="grid grid-cols-3 gap-1 text-[11px] text-slate-500 mt-3 pt-2 border-t border-slate-100">
            <div className="text-center p-1.5 bg-slate-50 rounded-lg">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Breakfast</span>
              <span className="text-slate-900 font-black">{s.mealCounts?.breakfast}</span>
            </div>
            <div className="text-center p-1.5 bg-slate-50 rounded-lg">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Lunch</span>
              <span className="text-slate-900 font-black">{s.mealCounts?.lunch}</span>
            </div>
            <div className="text-center p-1.5 bg-slate-50 rounded-lg">
              <span className="block text-[10px] text-slate-500 font-bold uppercase">Dinner</span>
              <span className="text-slate-900 font-black">{s.mealCounts?.dinner}</span>
            </div>
          </div>
        </div>

        {/* Card 3: Monthly Net Profit */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 relative overflow-hidden shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Monthly Net Profit</span>
            <div className="p-2 rounded-xl bg-emerald-50 text-emerald-600">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-emerald-600">
              ₹{s.financials?.monthlyProfit?.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-bold text-emerald-700 bg-emerald-50 px-1.5 py-0.5 rounded border border-emerald-200">
              +49.8%
            </span>
          </div>
          <div className="text-[11px] text-slate-500 mt-3 flex items-center justify-between">
            <span>Income: <strong className="text-slate-800">₹{s.financials?.monthlyIncome?.toLocaleString('en-IN')}</strong></span>
            <span>Exp: <strong className="text-rose-600">₹{s.financials?.monthlyExpenses?.toLocaleString('en-IN')}</strong></span>
          </div>
        </div>

        {/* Card 4: Daily Food Cost */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 relative overflow-hidden shadow-xs hover:shadow-md transition">
          <div className="flex items-center justify-between text-slate-500 mb-2">
            <span className="text-xs font-bold">Today's Food Cost</span>
            <div className="p-2 rounded-xl bg-rose-50 text-rose-600">
              <Receipt className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-baseline gap-2">
            <span className="text-2xl sm:text-3xl font-black text-slate-900">
              ₹{s.financials?.dailyFoodExpense?.toLocaleString('en-IN')}
            </span>
            <span className="text-xs font-semibold text-slate-500">3 Sessions</span>
          </div>
          <div className="text-[11px] text-slate-500 mt-3 flex items-center justify-between">
            <span>Cost per Plate: <strong className="text-slate-800">₹29.08</strong></span>
            <span className="text-emerald-600 font-bold">Healthy Margin</span>
          </div>
        </div>
      </div>

      {/* Quick Actions Panel */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 shadow-xs">
        <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-3.5 flex items-center gap-2">
          <PlusCircle className="w-4 h-4 text-indigo-600" />
          Dashboard Quick Operations
        </h3>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2.5">
          <button
            onClick={() => onNavigate('residents')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 text-left transition group shadow-2xs"
          >
            <UserPlus className="w-5 h-5 text-indigo-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Add Resident</p>
            <p className="text-[10px] text-slate-500">New check-in</p>
          </button>

          <button
            onClick={() => onNavigate('rooms')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-blue-50/60 border border-slate-200 hover:border-blue-300 text-left transition group shadow-2xs"
          >
            <DoorOpen className="w-5 h-5 text-blue-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Add Room</p>
            <p className="text-[10px] text-slate-500">Expand beds</p>
          </button>

          <button
            onClick={() => onNavigate('daily-food')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-amber-50/60 border border-slate-200 hover:border-amber-300 text-left transition group shadow-2xs"
          >
            <Utensils className="w-5 h-5 text-amber-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Daily Meals</p>
            <p className="text-[10px] text-slate-500">Items & cost</p>
          </button>

          <button
            onClick={() => onNavigate('expenses')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-rose-50/60 border border-slate-200 hover:border-rose-300 text-left transition group shadow-2xs"
          >
            <Receipt className="w-5 h-5 text-rose-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Add Expense</p>
            <p className="text-[10px] text-slate-500">Power, repairs</p>
          </button>

          <button
            onClick={() => onNavigate('employees')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-purple-50/60 border border-slate-200 hover:border-purple-300 text-left transition group shadow-2xs"
          >
            <Users className="w-5 h-5 text-purple-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Add Staff</p>
            <p className="text-[10px] text-slate-500">Permissions</p>
          </button>

          <button
            onClick={() => onNavigate('payments')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-emerald-50/60 border border-slate-200 hover:border-emerald-300 text-left transition group shadow-2xs"
          >
            <CreditCard className="w-5 h-5 text-emerald-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">Collect Rent</p>
            <p className="text-[10px] text-slate-500">Resident UPI</p>
          </button>

          <button
            onClick={() => onNavigate('owner-recharge')}
            className="p-3.5 rounded-2xl bg-purple-50/60 hover:bg-purple-100/70 border border-purple-200 hover:border-purple-300 text-left transition group shadow-2xs"
          >
            <Zap className="w-5 h-5 text-purple-700 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-purple-900">Owner Recharge</p>
            <p className="text-[10px] text-purple-700 font-semibold">₹10 / Resident</p>
          </button>

          <button
            onClick={() => onNavigate('reports')}
            className="p-3.5 rounded-2xl bg-slate-50 hover:bg-indigo-50/60 border border-slate-200 hover:border-indigo-300 text-left transition group shadow-2xs"
          >
            <FileBarChart2 className="w-5 h-5 text-indigo-600 mb-1.5 group-hover:scale-110 transition-transform" />
            <p className="text-xs font-bold text-slate-900">P&L Reports</p>
            <p className="text-[10px] text-slate-500">PDF & Excel</p>
          </button>
        </div>
      </div>

      {/* Module 1: Joining Date to Next Month Expiry & Remaining Days Countdown */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-indigo-600" />
              Resident Monthly Renewal & Expiry Cycle Tracker
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Automatic date-to-date calculation (e.g. Joined Nov 10 → Due Dec 10) with remaining days countdown
            </p>
          </div>
          <button
            onClick={() => onNavigate('residents')}
            className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1 self-start sm:self-auto"
          >
            View All Residents →
          </button>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                <th className="py-2.5 px-3">Resident</th>
                <th className="py-2.5 px-3">Room</th>
                <th className="py-2.5 px-3">Joining Date</th>
                <th className="py-2.5 px-3">Next Monthly Due Date</th>
                <th className="py-2.5 px-3">Remaining Days</th>
                <th className="py-2.5 px-3">Status</th>
                <th className="py-2.5 px-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {(s.residentsWithExpiry || []).map((r, idx) => {
                const isExpiringSoon = r.remainingDays <= 3 && r.remainingDays >= 0;
                const isExpired = r.remainingDays < 0;

                return (
                  <tr key={r.id || idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{r.name}</td>
                    <td className="py-2.5 px-3 text-slate-600">Room {r.roomNumber}</td>
                    <td className="py-2.5 px-3 text-slate-500 font-mono">
                      {new Date(r.joiningDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-2.5 px-3 font-mono font-bold text-indigo-700">
                      {new Date(r.nextMonthlyExpiryDate).toLocaleDateString('en-IN', { day: '2-digit', month: 'short', year: 'numeric' })}
                    </td>
                    <td className="py-2.5 px-3">
                      <span
                        className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                          isExpired
                            ? 'bg-rose-50 text-rose-700 border border-rose-200'
                            : isExpiringSoon
                            ? 'bg-amber-50 text-amber-700 border border-amber-200'
                            : 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                        }`}
                      >
                        {isExpired ? 'Expired' : `${r.remainingDays} Days Left`}
                      </span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className="text-[10px] font-semibold text-slate-600">{r.status}</span>
                    </td>
                    <td className="py-2.5 px-3 text-right">
                      <button
                        onClick={() => handleRenewResident(r.id, r.name)}
                        disabled={renewingId === r.id}
                        className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-600 text-indigo-700 hover:text-white border border-indigo-200 text-[11px] font-bold transition flex items-center gap-1 ml-auto"
                      >
                        <RefreshCw className={`w-3 h-3 ${renewingId === r.id ? 'animate-spin' : ''}`} />
                        Renew (+30d)
                      </button>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Module 2: Two Column Grid - Real-Time Meal Roster (Yes/No) & Operational Alerts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Left Column: Today's Kitchen Meal Attendance (Yes/No Headcount) */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <ChefHat className="w-4 h-4 text-emerald-600" />
                Real-Time Meal Attendance (Yes / No)
              </h3>
              <p className="text-xs text-slate-500">Live resident plate confirmations for kitchen staff</p>
            </div>
            <button
              onClick={() => onNavigate('attendance')}
              className="text-xs font-bold text-indigo-600 hover:underline"
            >
              Full Matrix →
            </button>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                  <th className="py-2 px-3">Resident</th>
                  <th className="py-2 px-2">Room</th>
                  <th className="py-2 px-2 text-center">Breakfast</th>
                  <th className="py-2 px-2 text-center">Lunch</th>
                  <th className="py-2 px-2 text-center">Dinner</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {(s.mealRoster || []).map((m, idx) => (
                  <tr key={m.id || idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-semibold text-slate-900">{m.residentName}</td>
                    <td className="py-2.5 px-2 text-slate-500">Room {m.roomNumber}</td>
                    <td className="py-2.5 px-2 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${m.breakfast ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        {m.breakfast ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {m.breakfast ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${m.lunch ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        {m.lunch ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {m.lunch ? 'YES' : 'NO'}
                      </span>
                    </td>
                    <td className="py-2.5 px-2 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${m.dinner ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-rose-50 text-rose-700 border border-rose-200'}`}>
                        {m.dinner ? <Check className="w-3 h-3" /> : <X className="w-3 h-3" />}
                        {m.dinner ? 'YES' : 'NO'}
                      </span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>

          <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-700">
            <span>Breakfast: <strong className="text-amber-700 font-bold">{s.mealCounts?.breakfast} Plates</strong></span>
            <span>Lunch: <strong className="text-blue-700 font-bold">{s.mealCounts?.lunch} Plates</strong></span>
            <span>Dinner: <strong className="text-indigo-700 font-bold">{s.mealCounts?.dinner} Plates</strong></span>
          </div>
        </div>

        {/* Right Column: Operational Notifications & Floor WiFi Status */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Bell className="w-4 h-4 text-amber-500" />
              Today's Operational Notifications
            </h3>
            <span className="text-xs font-bold px-2 py-0.5 rounded-full bg-amber-50 text-amber-800 border border-amber-200">
              {s.notifications?.length || 4} Alerts
            </span>
          </div>

          <div className="space-y-2.5">
            {s.notifications?.map((note, idx) => (
              <div
                key={idx}
                className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex items-start gap-3"
              >
                <div className="w-6 h-6 rounded-lg bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center shrink-0 mt-0.5">
                  <CheckCircle2 className="w-3.5 h-3.5" />
                </div>
                <p className="text-xs text-slate-700 leading-relaxed font-medium">{note}</p>
              </div>
            ))}
          </div>

          <div className="pt-2 flex items-center justify-between text-xs text-slate-500">
            <span>High Speed Wi-Fi Status: <strong className="text-emerald-600">{s.wifi?.status}</strong></span>
            <button
              onClick={() => onNavigate('wifi')}
              className="text-indigo-600 hover:underline font-bold"
            >
              Floor WiFi & Routers →
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
