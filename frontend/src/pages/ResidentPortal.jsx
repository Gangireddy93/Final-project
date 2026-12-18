import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Home,
  DoorOpen,
  Wifi,
  Utensils,
  CreditCard,
  AlertCircle,
  Copy,
  Check,
  Calendar,
  Clock,
  Sparkles,
  QrCode,
  ShieldCheck,
  Bell,
  CheckCircle2,
  XCircle,
  Layers,
  BellRing,
  X,
  CalendarCheck
} from 'lucide-react';

export default function ResidentPortal({ onOpenChatbot, onNavigate }) {
  const { user } = useAuth();
  const [profile, setProfile] = useState(null);
  const [menu, setMenu] = useState(null);
  const [wifi, setWifi] = useState(null);
  const [notices, setNotices] = useState([]);
  const [copied, setCopied] = useState(false);
  const [copiedFloor, setCopiedFloor] = useState(false);
  const [loading, setLoading] = useState(true);

  // Today's meal Yes/No attendance
  const [myMeals, setMyMeals] = useState({
    breakfast: { eaten: true, optedOut: false },
    lunch: { eaten: true, optedOut: false },
    dinner: { eaten: true, optedOut: false }
  });
  const [togglingMeal, setTogglingMeal] = useState('');

  // Weekly attendance history for this resident
  const [attendanceHistory, setAttendanceHistory] = useState([]);
  const [selectedHistoryDate, setSelectedHistoryDate] = useState(new Date().toISOString().split('T')[0]);

  // Complaint modal
  const [ticketModal, setTicketModal] = useState(false);
  const [ticketData, setTicketData] = useState({
    title: '',
    category: 'WiFi',
    description: '',
    priority: 'Medium'
  });

  // 15-Day Vacate Notice Modal
  const [noticeModal, setNoticeModal] = useState(false);
  const [noticeReason, setNoticeReason] = useState('Completing college / Job relocation');
  const [noticeStatusMsg, setNoticeStatusMsg] = useState('');

  const loadResidentData = async () => {
    try {
      setLoading(true);
      const [meData, menuData, wifiData, noticeData, mealsData, historyData] = await Promise.all([
        api.getMe(),
        api.getWeeklyMenu(),
        api.getWiFi(),
        api.getNotices(),
        api.getMyTodayMeals().catch(() => ({ meals: { breakfast: { eaten: true }, lunch: { eaten: true }, dinner: { eaten: true } } })),
        api.getMyAttendanceHistory().catch(() => ({ history: [] }))
      ]);

      const resident = meData.residentDetails || {
        name: user?.name || 'Rahul Sharma',
        roomNumber: '101',
        bedLabel: 'Bed 1',
        monthlyRent: 7000,
        paymentStatus: 'Paid',
        foodPreference: 'Non-Veg',
        joiningDate: new Date(),
        nextMonthlyExpiryDate: new Date(Date.now() + 30 * 24 * 60 * 60 * 1000),
        remainingDays: 30
      };

      setProfile(resident);
      setMenu(menuData.menu);
      setWifi(wifiData.wifi);
      setNotices(noticeData.notices || []);
      if (mealsData?.meals) setMyMeals(mealsData.meals);
      if (historyData?.history) setAttendanceHistory(historyData.history);
    } catch (err) {
      console.error('Failed to load resident portal data:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadResidentData();
  }, []);

  const handleToggleMeal = async (mealKey) => {
    try {
      setTogglingMeal(mealKey);
      const currentEaten = myMeals[mealKey]?.eaten !== false;
      const nextEaten = !currentEaten;

      const res = await api.toggleMyMeal({
        meal: mealKey,
        eaten: nextEaten
      });

      if (res?.meals) {
        setMyMeals(res.meals);
      }
      // Reload history to stay synchronized
      api.getMyAttendanceHistory().then(h => {
        if (h?.history) setAttendanceHistory(h.history);
      });
    } catch (err) {
      alert(err.message || 'Failed to update meal preference.');
    } finally {
      setTogglingMeal('');
    }
  };

  const handleCopyPassword = (pass, setFlag) => {
    if (pass) {
      navigator.clipboard.writeText(pass);
      setFlag(true);
      setTimeout(() => setFlag(false), 2000);
    }
  };

  const handleRegisterTicket = async (e) => {
    e.preventDefault();
    try {
      await api.addComplaint({
        ...ticketData,
        residentName: profile?.name || user?.name,
        roomNumber: profile?.roomNumber || '101'
      });
      setTicketModal(false);
      setTicketData({ title: '', category: 'WiFi', description: '', priority: 'Medium' });
      alert('Maintenance request registered! Our technician has been alerted.');
    } catch (err) {
      alert(err.message || 'Ticket creation failed.');
    }
  };

  const handleSubmitVacateNotice = async (e) => {
    e.preventDefault();
    if (!profile?._id) return;
    try {
      const res = await api.submitVacateNotice(profile._id, {
        noticeDays: 15,
        reason: noticeReason
      });
      setNoticeModal(false);
      setNoticeStatusMsg(`15-day notice submitted! Scheduled departure date: ${new Date(res.vacateDate).toLocaleDateString()}`);
      loadResidentData();
    } catch (err) {
      alert(err.message || 'Notice submission failed.');
    }
  };

  const dayOfWeek = new Date().toLocaleDateString('en-US', { weekday: 'long' });
  const todayMenu = menu?.days?.find(d => d.day === dayOfWeek) || menu?.days?.[0];

  // Match floor router based on room number
  const roomNumStr = String(profile?.roomNumber || '101');
  let matchedFloor = '1st Floor';
  if (roomNumStr.startsWith('2')) matchedFloor = '2nd Floor';
  else if (roomNumStr.startsWith('3')) matchedFloor = '3rd Floor';
  else if (roomNumStr.startsWith('0') || roomNumStr.toLowerCase().startsWith('g')) matchedFloor = 'Ground Floor';

  const floorRouters = wifi?.floorRouters || [];
  const assignedFloorRouter = floorRouters.find(fr => fr.floor.toLowerCase().includes(matchedFloor.toLowerCase())) || {
    floor: `${matchedFloor}`,
    ssid: `Sri Lakshmi PG - ${matchedFloor} 5G`,
    password: `Lakshmi${matchedFloor.replace(' ', '')}@2026`,
    routerModel: 'TP-Link Archer AX55 (Wi-Fi 6)'
  };

  const joiningD = profile?.joiningDate ? new Date(profile.joiningDate) : new Date();
  const expiryD = profile?.nextMonthlyExpiryDate ? new Date(profile.nextMonthlyExpiryDate) : new Date(Date.now() + 30 * 24 * 60 * 60 * 1000);
  const remainingDays = profile?.remainingDays !== undefined ? profile.remainingDays : 30;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Notice Toast */}
      {noticeStatusMsg && (
        <div className="p-3.5 rounded-2xl bg-amber-50 border border-amber-200 text-amber-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{noticeStatusMsg}</span>
          <button onClick={() => setNoticeStatusMsg('')} className="text-amber-600 hover:text-amber-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Resident Welcome Banner in White Theme */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold text-xl shadow-xs">
              {profile?.name ? profile.name.charAt(0) : 'R'}
            </div>
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-600 block">
                Resident Self-Service Portal
              </span>
              <h2 className="text-xl sm:text-2xl font-black text-slate-900">
                Welcome back, {profile?.name || user?.name || 'Resident'}!
              </h2>
              <p className="text-xs text-slate-500 mt-0.5">
                Room <strong className="text-slate-800">{profile?.roomNumber || '101'}</strong> ({profile?.bedLabel || 'Bed 1'}) • {matchedFloor} • Sri Lakshmi PG
              </p>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={onOpenChatbot}
              className="px-3.5 py-2 rounded-xl bg-gradient-to-r from-indigo-50 to-purple-50 hover:from-indigo-100 hover:to-purple-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
            >
              <Sparkles className="w-4 h-4" />
              Ask AI Assistant
            </button>
            <button
              onClick={() => setTicketModal(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 border border-slate-200 text-xs font-semibold transition flex items-center gap-1.5"
            >
              <AlertCircle className="w-4 h-4 text-amber-500" />
              Raise Maintenance Ticket
            </button>
            {!profile?.isUnderNotice && (
              <button
                onClick={() => setNoticeModal(true)}
                className="px-3.5 py-2 rounded-xl bg-amber-50 hover:bg-amber-100 text-amber-800 border border-amber-200 text-xs font-semibold transition flex items-center gap-1.5"
              >
                <BellRing className="w-4 h-4 text-amber-600" />
                15-Day Vacate Notice
              </button>
            )}
          </div>
        </div>

        {/* Resident Personal Metric Strip */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Monthly Rent</p>
            <p className="text-base font-black text-emerald-600 mt-0.5">₹{profile?.monthlyRent?.toLocaleString('en-IN')}</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Payment Status</p>
            <p className={`text-base font-bold mt-0.5 ${profile?.paymentStatus === 'Paid' ? 'text-emerald-600' : 'text-rose-600'}`}>
              {profile?.paymentStatus || 'Paid'}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Next Monthly Due Date</p>
            <p className="text-base font-mono font-bold text-slate-900 mt-0.5">
              {expiryD.toLocaleDateString('en-IN', { day: '2-digit', month: 'short' })}
            </p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Cycle Status</p>
            <p className="text-base font-bold text-indigo-600 mt-0.5">
              {remainingDays} Days Left
            </p>
          </div>
        </div>
      </div>

      {/* Module: Today's Meal Headcount Confirmation (Interactive YES / NO) */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Utensils className="w-4 h-4 text-emerald-600" />
              Today's Meal Headcount Confirmation (Yes / No Toggle)
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Confirm your plate so the chef knows exact portion sizes. Updates reflect live on Owner's Dashboard.
            </p>
          </div>
          <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200 self-start sm:self-auto">
            {dayOfWeek} Menu
          </span>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Breakfast Card */}
          <div className={`p-4 rounded-2xl border transition ${myMeals.breakfast?.eaten !== false ? 'bg-amber-50/60 border-amber-300' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-amber-800">🍳 Breakfast</span>
              <span className="text-[10px] font-mono font-semibold text-slate-500">{todayMenu?.breakfastTiming || '07:30 - 09:30 AM'}</span>
            </div>
            <p className="text-xs text-slate-800 font-semibold mb-3 min-h-[32px]">
              {todayMenu?.breakfast || 'Idly, Sambar, Coconut Chutney & Tea'}
            </p>
            <button
              onClick={() => handleToggleMeal('breakfast')}
              disabled={togglingMeal === 'breakfast'}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                myMeals.breakfast?.eaten !== false
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
              }`}
            >
              {myMeals.breakfast?.eaten !== false ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {myMeals.breakfast?.eaten !== false ? 'YES, I will eat Breakfast' : 'NO, Skipping Breakfast'}
            </button>
          </div>

          {/* Lunch Card */}
          <div className={`p-4 rounded-2xl border transition ${myMeals.lunch?.eaten !== false ? 'bg-blue-50/60 border-blue-300' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-blue-800">🍛 Lunch</span>
              <span className="text-[10px] font-mono font-semibold text-slate-500">{todayMenu?.lunchTiming || '12:30 - 02:30 PM'}</span>
            </div>
            <p className="text-xs text-slate-800 font-semibold mb-3 min-h-[32px]">
              {todayMenu?.lunch || 'Steamed Rice, Dal Tadka, Veg Curry & Curd'}
            </p>
            <button
              onClick={() => handleToggleMeal('lunch')}
              disabled={togglingMeal === 'lunch'}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                myMeals.lunch?.eaten !== false
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
              }`}
            >
              {myMeals.lunch?.eaten !== false ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {myMeals.lunch?.eaten !== false ? 'YES, I will eat Lunch' : 'NO, Skipping Lunch'}
            </button>
          </div>

          {/* Dinner Card */}
          <div className={`p-4 rounded-2xl border transition ${myMeals.dinner?.eaten !== false ? 'bg-indigo-50/60 border-indigo-300' : 'bg-slate-50 border-slate-200 opacity-80'}`}>
            <div className="flex items-center justify-between mb-2">
              <span className="font-bold text-xs text-indigo-800">🍽️ Dinner</span>
              <span className="text-[10px] font-mono font-semibold text-slate-500">{todayMenu?.dinnerTiming || '07:30 - 10:00 PM'}</span>
            </div>
            <p className="text-xs text-slate-800 font-semibold mb-3 min-h-[32px]">
              {todayMenu?.dinner || 'Hot Chapati, Paneer Curry, Jeera Rice'}
            </p>
            <button
              onClick={() => handleToggleMeal('dinner')}
              disabled={togglingMeal === 'dinner'}
              className={`w-full py-2 px-3 rounded-xl text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-xs ${
                myMeals.dinner?.eaten !== false
                  ? 'bg-emerald-600 hover:bg-emerald-500 text-white'
                  : 'bg-rose-50 hover:bg-rose-100 text-rose-700 border border-rose-200'
              }`}
            >
              {myMeals.dinner?.eaten !== false ? <CheckCircle2 className="w-4 h-4" /> : <XCircle className="w-4 h-4" />}
              {myMeals.dinner?.eaten !== false ? 'YES, I will eat Dinner' : 'NO, Skipping Dinner'}
            </button>
          </div>
        </div>
      </div>

      {/* Module: Resident Daily & Weekly Attendance Matrix with Date Picker */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <CalendarCheck className="w-4 h-4 text-indigo-600" />
              My Daily & Weekly Attendance History
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Verified record of physical attendance and meal plate consumption over the past 7 days
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-[11px] font-semibold text-slate-500">Pick Date:</span>
            <input
              type="date"
              value={selectedHistoryDate}
              onChange={(e) => setSelectedHistoryDate(e.target.value)}
              className="px-3 py-1.5 rounded-xl border border-slate-200 bg-slate-50 text-xs font-semibold text-slate-800 focus:outline-none focus:border-indigo-600"
            />
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                <th className="py-2.5 px-3">Date & Day</th>
                <th className="py-2.5 px-3">Hostel Physical Status</th>
                <th className="py-2.5 px-3 text-center">Breakfast Eaten</th>
                <th className="py-2.5 px-3 text-center">Lunch Eaten</th>
                <th className="py-2.5 px-3 text-center">Dinner Eaten</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {attendanceHistory.length === 0 ? (
                <tr>
                  <td colSpan="5" className="text-center py-6 text-slate-400 text-xs">Loading attendance history...</td>
                </tr>
              ) : (
                attendanceHistory.map((item, idx) => (
                  <tr key={idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900">
                      {item.displayDate} <span className="text-slate-400 font-normal">({item.day})</span>
                    </td>
                    <td className="py-2.5 px-3">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.status === 'Present'
                          ? 'bg-emerald-50 text-emerald-700 border border-emerald-200'
                          : 'bg-rose-50 text-rose-700 border border-rose-200'
                      }`}>
                        {item.status}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.breakfast ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.breakfast ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-400" />}
                        {item.breakfast ? 'Eaten' : 'Skipped'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.lunch ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.lunch ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-400" />}
                        {item.lunch ? 'Eaten' : 'Skipped'}
                      </span>
                    </td>
                    <td className="py-2.5 px-3 text-center">
                      <span className={`inline-flex items-center gap-1 text-[10px] font-bold px-2 py-0.5 rounded-full ${
                        item.dinner ? 'bg-emerald-50 text-emerald-700 border border-emerald-200' : 'bg-slate-100 text-slate-500'
                      }`}>
                        {item.dinner ? <Check className="w-3 h-3 text-emerald-600" /> : <X className="w-3 h-3 text-slate-400" />}
                        {item.dinner ? 'Eaten' : 'Skipped'}
                      </span>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Two Column Grid: Floor WiFi & General PG WiFi */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* Your Floor-Specific Router */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Your Floor WiFi ({matchedFloor})
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              Optimal Signal
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Floor Network (SSID)</span>
                <span className="text-sm font-bold text-slate-900">{assignedFloorRouter.ssid}</span>
              </div>
              <span className="text-xs text-indigo-600 font-bold">{assignedFloorRouter.floor}</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Floor WiFi Password</span>
                <span className="text-sm font-mono font-bold text-indigo-700">{assignedFloorRouter.password}</span>
              </div>
              <button
                onClick={() => handleCopyPassword(assignedFloorRouter.password, setCopiedFloor)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              >
                {copiedFloor ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copiedFloor ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 pt-1">
            Connect to this router for low latency and highest bandwidth on your floor.
          </p>
        </div>

        {/* Main PG Mesh WiFi */}
        <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Wifi className="w-4 h-4 text-emerald-600" />
              Main PG Mesh Fiber (Dining / Common)
            </h3>
            <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
              300 Mbps Unlimited
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Main PG SSID</span>
                <span className="text-sm font-bold text-slate-900">{wifi?.networkName || 'Sri Lakshmi PG WiFi'}</span>
              </div>
              <span className="text-xs text-slate-500 font-medium">Airtel Fiber 5G</span>
            </div>

            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between">
              <div>
                <span className="text-[10px] uppercase font-bold text-slate-500 block">Main Password</span>
                <span className="text-sm font-mono font-bold text-indigo-700">{wifi?.password || 'SriLakshmi@5G'}</span>
              </div>
              <button
                onClick={() => handleCopyPassword(wifi?.password, setCopied)}
                className="px-3 py-1.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
              >
                {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
                {copied ? 'Copied' : 'Copy'}
              </button>
            </div>
          </div>

          <p className="text-[11px] text-slate-500 pt-1">
            Common mesh network available in the dining hall, reception, and study lounges.
          </p>
        </div>
      </div>

      {/* Notice Board */}
      <div className="bg-white border border-slate-200 rounded-3xl p-5 sm:p-6 space-y-4 shadow-sm">
        <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
          <Bell className="w-4 h-4 text-amber-500" />
          PG Notice Board & Announcements
        </h3>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {notices.map(n => (
            <div key={n._id} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-indigo-50 text-indigo-700 border border-indigo-200">
                  {n.category}
                </span>
                <span className="text-[10px] text-slate-400">
                  {new Date(n.date).toLocaleDateString()}
                </span>
              </div>
              <h4 className="text-xs font-bold text-slate-900">{n.title}</h4>
              <p className="text-xs text-slate-600 leading-relaxed">{n.content}</p>
            </div>
          ))}
        </div>
      </div>

      {/* 15-Day Vacate Notice Request Modal */}
      {noticeModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <div className="flex items-center gap-2">
                <BellRing className="w-5 h-5 text-amber-600" />
                <h3 className="text-base font-bold text-slate-900">15-Day Vacate Notice</h3>
              </div>
              <button onClick={() => setNoticeModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <p className="text-xs text-slate-600 leading-relaxed">
              Submitting this notice starts your official 15-day departure countdown. The PG owner will process security deposit settlement and bed turnover.
            </p>

            <form onSubmit={handleSubmitVacateNotice} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Reason for Leaving</label>
                <textarea
                  rows="3"
                  required
                  value={noticeReason}
                  onChange={(e) => setNoticeReason(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-amber-500"
                  placeholder="e.g. Job transfer, completed college exams, returning home..."
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setNoticeModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-500 text-white text-xs font-bold transition shadow-md shadow-amber-600/20"
                >
                  Submit 15-Day Notice
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Ticket Complaint Modal */}
      {ticketModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Report an Issue / Complaint</h3>
              <button onClick={() => setTicketModal(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleRegisterTicket} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Issue Category</label>
                <select
                  value={ticketData.category}
                  onChange={(e) => setTicketData({ ...ticketData, category: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                >
                  <option value="WiFi">WiFi & Internet</option>
                  <option value="Plumbing">Plumbing & Water</option>
                  <option value="Electrical">Electrical / AC / Fan</option>
                  <option value="Cleaning">Housekeeping & Cleaning</option>
                  <option value="Food">Food & Mess Quality</option>
                  <option value="Other">Other</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Brief Title</label>
                <input
                  type="text"
                  required
                  value={ticketData.title}
                  onChange={(e) => setTicketData({ ...ticketData, title: e.target.value })}
                  placeholder="e.g. WiFi signal weak in Bed 2"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Detailed Description</label>
                <textarea
                  rows="3"
                  required
                  value={ticketData.description}
                  onChange={(e) => setTicketData({ ...ticketData, description: e.target.value })}
                  placeholder="Please specify room corner, exact issue..."
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-2 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setTicketModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold shadow-xs"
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
