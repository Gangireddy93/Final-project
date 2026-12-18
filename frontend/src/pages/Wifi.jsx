import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  Wifi,
  Key,
  Copy,
  Check,
  Calendar,
  AlertTriangle,
  RotateCcw,
  ShieldCheck,
  Users,
  DollarSign,
  Plus,
  Radio,
  Layers,
  Trash2,
  X
} from 'lucide-react';

export default function WifiPage() {
  const { user } = useAuth();
  const isManagement = ['owner', 'admin', 'manager'].includes(user?.role);

  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [copiedMap, setCopiedMap] = useState({});
  const [statusMsg, setStatusMsg] = useState('');

  // Recharge Modal
  const [rechargeModalOpen, setRechargeModalOpen] = useState(false);
  const [rechargeAmount, setRechargeAmount] = useState(999);
  const [validityDays, setValidityDays] = useState(30);

  // Main Wi-Fi Password Modal
  const [editPassModalOpen, setEditPassModalOpen] = useState(false);
  const [newPassword, setNewPassword] = useState('');
  const [newNetworkName, setNewNetworkName] = useState('');

  // Floor Router Modal
  const [floorModalOpen, setFloorModalOpen] = useState(false);
  const [floorData, setFloorData] = useState({
    floor: '1st Floor',
    ssid: 'Sri Lakshmi PG - 1st Floor 5G',
    password: 'LakshmiFloor1@2026',
    routerModel: 'TP-Link Archer AX55 (Wi-Fi 6)'
  });

  const fetchWiFi = async () => {
    try {
      setLoading(true);
      const res = await api.getWiFi();
      setData(res);
      setNewPassword(res.wifi?.password || '');
      setNewNetworkName(res.wifi?.networkName || '');
    } catch (err) {
      console.error('Fetch wifi error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchWiFi();
  }, []);

  const handleCopy = (key, text) => {
    if (!text) return;
    navigator.clipboard.writeText(text);
    setCopiedMap({ ...copiedMap, [key]: true });
    setTimeout(() => {
      setCopiedMap(prev => ({ ...prev, [key]: false }));
    }, 2000);
  };

  const handleSaveWiFiDetails = async (e) => {
    e.preventDefault();
    try {
      await api.updateWiFi({
        networkName: newNetworkName,
        password: newPassword
      });
      setEditPassModalOpen(false);
      fetchWiFi();
      setStatusMsg('Main Wi-Fi credentials updated successfully!');
      setTimeout(() => setStatusMsg(''), 3000);
    } catch (err) {
      alert(err.message || 'Failed to update WiFi.');
    }
  };

  const handleRecordRecharge = async (e) => {
    e.preventDefault();
    try {
      const res = await api.recordWiFiRecharge({
        amount: Number(rechargeAmount),
        validityDays: Number(validityDays)
      });
      setStatusMsg(res.message);
      setTimeout(() => setStatusMsg(''), 3000);
      setRechargeModalOpen(false);
      fetchWiFi();
    } catch (err) {
      alert(err.message || 'Recharge logging failed.');
    }
  };

  const handleSaveFloorRouter = async (e) => {
    e.preventDefault();
    try {
      await api.saveFloorRouter(floorData);
      setFloorModalOpen(false);
      fetchWiFi();
      setStatusMsg(`WiFi Router for ${floorData.floor} added successfully!`);
      setTimeout(() => setStatusMsg(''), 3500);
    } catch (err) {
      alert(err.message || 'Failed to save floor router.');
    }
  };

  const handleDeleteFloorRouter = async (routerId, floorName) => {
    if (!window.confirm(`Delete WiFi router configuration for ${floorName}?`)) return;
    try {
      await api.deleteFloorRouter(routerId);
      setStatusMsg(`Router for ${floorName} deleted.`);
      setTimeout(() => setStatusMsg(''), 3000);
      fetchWiFi();
    } catch (err) {
      alert(err.message || 'Failed to delete router.');
    }
  };

  const wifi = data?.wifi || {
    networkName: 'Sri Lakshmi PG WiFi',
    password: 'SriLakshmi@5G',
    provider: 'Airtel Fiber',
    monthlyPlan: 999,
    speedMbps: 300,
    status: 'Active',
    rechargeHistory: [],
    floorRouters: []
  };

  const floorRouters = wifi.floorRouters && wifi.floorRouters.length > 0 ? wifi.floorRouters : [
    { _id: 'f1', floor: 'Ground Floor', ssid: 'Sri Lakshmi PG - Ground Floor 5G', password: 'LakshmiGround@2026', routerModel: 'TP-Link Archer AX55', status: 'Active' },
    { _id: 'f2', floor: '1st Floor', ssid: 'Sri Lakshmi PG - 1st Floor 5G', password: 'LakshmiFloor1@2026', routerModel: 'TP-Link Archer AX55', status: 'Active' },
    { _id: 'f3', floor: '2nd Floor', ssid: 'Sri Lakshmi PG - 2nd Floor 5G', password: 'LakshmiFloor2@2026', routerModel: 'TP-Link Archer AX55', status: 'Active' },
    { _id: 'f4', floor: 'Dining Hall', ssid: 'Sri Lakshmi PG - Dining 5G', password: 'LakshmiDining@2026', routerModel: 'Netgear Nighthawk', status: 'Active' }
  ];

  const activeResidents = data?.activeResidentsCount || 40;
  const perResidentFee = data?.rechargePerResident || 10;
  const totalResidentPool = data?.totalResidentRechargeCharge || (activeResidents * perResidentFee);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Toast Alert */}
      {statusMsg && (
        <div className="p-3.5 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <span>{statusMsg}</span>
          <button onClick={() => setStatusMsg('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <Wifi className="w-6 h-6 text-indigo-600" />
            High-Speed Wi-Fi & Floor Network Hub
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Commercial Mesh Fiber network, floor-wise router credentials & resident recharge engine
          </p>
        </div>

        {isManagement && (
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setFloorModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white transition flex items-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Floor Router
            </button>
            <button
              onClick={() => setEditPassModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition flex items-center gap-1.5 border border-slate-200"
            >
              <Key className="w-3.5 h-3.5 text-slate-500" />
              Change Main Password
            </button>
            <button
              onClick={() => setRechargeModalOpen(true)}
              className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition flex items-center gap-1.5 border border-slate-200"
            >
              <RotateCcw className="w-3.5 h-3.5 text-slate-500" />
              Log ISP Recharge
            </button>
          </div>
        )}
      </div>

      {/* Main Wi-Fi Card in Clean White */}
      <div className="p-6 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <div className="w-14 h-14 rounded-2xl bg-indigo-50 text-indigo-600 border border-indigo-200 flex items-center justify-center">
              <Radio className="w-7 h-7" />
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h3 className="text-lg font-black text-slate-900">{wifi.networkName}</h3>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {wifi.status}
                </span>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">
                {wifi.provider} • Ultra High-Speed {wifi.speedMbps} Mbps Fiber Unlimited
              </p>
            </div>
          </div>

          {/* 1-Click Password Copy Pill */}
          <div className="flex items-center gap-3 bg-slate-50 p-2.5 rounded-2xl border border-slate-200">
            <div>
              <span className="text-[9px] font-bold uppercase tracking-wider text-slate-500 block">Main Password</span>
              <span className="text-xs font-mono font-bold text-indigo-700">{wifi.password}</span>
            </div>
            <button
              onClick={() => handleCopy('main', wifi.password)}
              className="p-2 rounded-xl bg-white hover:bg-indigo-50 text-indigo-700 border border-slate-200 transition shadow-2xs"
              title="Copy Password"
            >
              {copiedMap['main'] ? <Check className="w-4 h-4 text-emerald-600" /> : <Copy className="w-4 h-4" />}
            </button>
          </div>
        </div>

        {/* Quick Spec Matrix */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 pt-4 border-t border-slate-100">
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Mesh Coverage</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">All 4 Floors + Dining</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Security Encryption</p>
            <p className="text-sm font-bold text-emerald-700 mt-0.5">WPA3 Enterprise</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">Connected Devices</p>
            <p className="text-sm font-bold text-indigo-700 mt-0.5">{activeResidents * 2} Devices</p>
          </div>
          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-[10px] font-semibold text-slate-500">ISP Monthly Bill</p>
            <p className="text-sm font-bold text-slate-900 mt-0.5">₹{wifi.monthlyPlan} / month</p>
          </div>
        </div>
      </div>

      {/* Floor-Wise Routers Section */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
        <div className="flex items-center justify-between pb-3 border-b border-slate-100">
          <div>
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Layers className="w-4 h-4 text-indigo-600" />
              Floor-Wise WiFi Routers & Passwords
            </h3>
            <p className="text-xs text-slate-500 mt-0.5">
              Dedicated high-gain access points installed on each floor with distinct credentials
            </p>
          </div>
          {isManagement && (
            <button
              onClick={() => setFloorModalOpen(true)}
              className="text-xs font-bold text-indigo-600 hover:underline flex items-center gap-1"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Floor
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {floorRouters.map((fr, idx) => (
            <div
              key={fr._id || idx}
              className="p-4 rounded-2xl bg-slate-50 border border-slate-200 hover:border-indigo-300 transition space-y-3"
            >
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2.5">
                  <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 flex items-center justify-center font-bold text-xs">
                    {fr.floor.charAt(0)}
                  </div>
                  <div>
                    <h4 className="text-xs font-bold text-slate-900">{fr.floor}</h4>
                    <p className="text-[10px] text-slate-500">{fr.routerModel || 'Wi-Fi 6 Router'}</p>
                  </div>
                </div>
                <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                  {fr.status || 'Active'}
                </span>
              </div>

              <div className="space-y-1.5 text-xs bg-white p-3 rounded-xl border border-slate-200">
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">Network SSID:</span>
                  <span className="font-bold text-slate-900 text-[11px] truncate max-w-[180px]">{fr.ssid}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-500 text-[11px]">Floor Password:</span>
                  <span className="font-mono font-bold text-indigo-700 text-[11px]">{fr.password}</span>
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-1">
                <button
                  onClick={() => handleCopy(`floor-${idx}`, fr.password)}
                  className="px-3 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-2xs"
                >
                  {copiedMap[`floor-${idx}`] ? <Check className="w-3.5 h-3.5 text-emerald-600" /> : <Copy className="w-3.5 h-3.5 text-slate-500" />}
                  {copiedMap[`floor-${idx}`] ? 'Copied' : 'Copy Password'}
                </button>
                {isManagement && fr._id && fr._id !== 'f1' && (
                  <button
                    onClick={() => handleDeleteFloorRouter(fr._id, fr.floor)}
                    className="p-1.5 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 transition"
                    title="Delete Floor Router"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                  </button>
                )}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Section: Per-Person Recharge Calculation Engine */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-4 shadow-sm">
        <div>
          <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
            <DollarSign className="w-4 h-4 text-emerald-600" />
            Resident Per-Person Utility Pool (₹10 / Resident)
          </h3>
          <p className="text-xs text-slate-500 mt-1">
            Internal utility calculation: tracks service contribution from all active occupants
          </p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-slate-500 text-[11px] mb-1 font-semibold">Total Active Residents</p>
            <p className="text-2xl font-black text-slate-900">{activeResidents}</p>
            <p className="text-[10px] text-slate-500 mt-1">Active Wi-Fi beneficiaries</p>
          </div>

          <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200">
            <p className="text-slate-500 text-[11px] mb-1 font-semibold">Per-Person Rate</p>
            <p className="text-2xl font-black text-indigo-700">₹{perResidentFee}</p>
            <p className="text-[10px] text-slate-500 mt-1">Monthly maintenance component</p>
          </div>

          <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-teal-50 border border-emerald-200">
            <p className="text-emerald-800 text-[11px] mb-1 font-bold">Total Resident Pool</p>
            <p className="text-2xl font-black text-emerald-700">₹{totalResidentPool}</p>
            <p className="text-[10px] text-slate-600 mt-1">
              Formula: {activeResidents} Residents × ₹{perResidentFee} = ₹{totalResidentPool}
            </p>
          </div>
        </div>
      </div>

      {/* Add Floor Router Modal in Clean White */}
      {floorModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <div className="flex items-center justify-between pb-2 border-b border-slate-100">
              <h3 className="text-base font-bold text-slate-900">Add Floor WiFi Router</h3>
              <button onClick={() => setFloorModalOpen(false)} className="text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            </div>

            <form onSubmit={handleSaveFloorRouter} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Floor Name</label>
                <input
                  type="text"
                  required
                  value={floorData.floor}
                  onChange={(e) => setFloorData({ ...floorData, floor: e.target.value })}
                  placeholder="e.g. 3rd Floor, Terrace, Dining Hall"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Network SSID Name</label>
                <input
                  type="text"
                  required
                  value={floorData.ssid}
                  onChange={(e) => setFloorData({ ...floorData, ssid: e.target.value })}
                  placeholder="e.g. Sri Lakshmi PG - 3rd Floor 5G"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">WiFi Password</label>
                <input
                  type="text"
                  required
                  value={floorData.password}
                  onChange={(e) => setFloorData({ ...floorData, password: e.target.value })}
                  placeholder="e.g. LakshmiFloor3@2026"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Router Hardware Model</label>
                <input
                  type="text"
                  value={floorData.routerModel}
                  onChange={(e) => setFloorData({ ...floorData, routerModel: e.target.value })}
                  placeholder="e.g. TP-Link Archer AX55 (Wi-Fi 6)"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setFloorModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-md shadow-indigo-600/20"
                >
                  Save Floor Router
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Record Recharge Modal */}
      {rechargeModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Log ISP Broadband Recharge</h3>
            <p className="text-xs text-slate-500">
              Records an expense entry in the ledger and extends ISP plan validity.
            </p>

            <form onSubmit={handleRecordRecharge} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Recharge Amount (₹)</label>
                <input
                  type="number"
                  required
                  value={rechargeAmount}
                  onChange={(e) => setRechargeAmount(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Validity (Days)</label>
                <input
                  type="number"
                  required
                  value={validityDays}
                  onChange={(e) => setValidityDays(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setRechargeModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-xs"
                >
                  Save Recharge
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* Change Password Modal */}
      {editPassModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Update Main Wi-Fi SSID & Password</h3>

            <form onSubmit={handleSaveWiFiDetails} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Network Name (SSID)</label>
                <input
                  type="text"
                  required
                  value={newNetworkName}
                  onChange={(e) => setNewNetworkName(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">New Wi-Fi Password</label>
                <input
                  type="text"
                  required
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3 border-t border-slate-100">
                <button
                  type="button"
                  onClick={() => setEditPassModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-semibold text-slate-700"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-xs font-bold text-white shadow-xs"
                >
                  Update Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
