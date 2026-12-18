import React, { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import {
  Building2,
  Crown,
  Briefcase,
  User,
  ShieldCheck,
  Lock,
  Phone,
  Mail,
  MapPin,
  ArrowRight,
  Sparkles,
  ChefHat,
  CheckCircle2
} from 'lucide-react';

export default function Login() {
  const { login, registerOwner } = useAuth();

  // Exactly 3 public roles requested: 'owner' | 'employee' | 'resident'
  const [activeRole, setActiveRole] = useState('owner');
  const [isRegisterMode, setIsRegisterMode] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  // Login form state
  const [loginIdentifier, setLoginIdentifier] = useState('9876543210');
  const [loginPassword, setLoginPassword] = useState('password123');

  // Register form state
  const [regData, setRegData] = useState({
    pgName: 'Sri Lakshmi PG',
    ownerName: 'Gangireddy',
    email: 'owner@gmail.com',
    mobile: '9876543210',
    password: 'password123',
    confirmPassword: 'password123',
    pgAddress: 'Plot 42, Marathahalli Outer Ring Road, Bengaluru'
  });

  const selectRole = (role) => {
    setActiveRole(role);
    setError('');
    setIsRegisterMode(false);

    if (role === 'owner') {
      setLoginIdentifier('9876543210');
      setLoginPassword('password123');
    } else if (role === 'employee') {
      setLoginIdentifier('9876543220');
      setLoginPassword('manager123');
    } else if (role === 'resident') {
      setLoginIdentifier('9876543010');
      setLoginPassword('resident123');
    }
  };

  const handleLoginSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      await login(loginIdentifier, loginPassword);
    } catch (err) {
      setError(err.message || 'Login failed. Please check your mobile/email and password.');
    } finally {
      setLoading(false);
    }
  };

  const handleRegisterSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (regData.password !== regData.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setLoading(true);
    try {
      await registerOwner(regData);
    } catch (err) {
      setError(err.message || 'Registration failed.');
    } finally {
      setLoading(false);
    }
  };

  const getRoleBadge = () => {
    switch (activeRole) {
      case 'owner':
        return {
          title: 'PG Owner Portal',
          sub: 'Full business P&L, subscription recharge, staff salaries, rooms & financials',
          icon: Crown,
          color: 'text-indigo-700 bg-indigo-50 border-indigo-200'
        };
      case 'employee':
        return {
          title: 'Employee & Staff Portal',
          sub: 'Operational access: Attendance, Mess Kitchen, Room Assignments & Complaints',
          icon: Briefcase,
          color: 'text-blue-700 bg-blue-50 border-blue-200'
        };
      case 'resident':
        return {
          title: 'Resident Self-Service Portal',
          sub: 'View assigned room, daily meals Yes/No toggle, floor WiFi & 15-day notice',
          icon: User,
          color: 'text-emerald-700 bg-emerald-50 border-emerald-200'
        };
      default:
        return {
          title: 'Portal Login',
          sub: 'Secure authentication',
          icon: ShieldCheck,
          color: 'text-slate-700 bg-slate-100 border-slate-200'
        };
    }
  };

  const roleInfo = getRoleBadge();
  const RoleIcon = roleInfo.icon;

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col justify-center items-center p-4 relative overflow-hidden">
      {/* Soft gradient accent bubbles */}
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-indigo-100/60 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute bottom-1/4 right-1/4 w-80 h-80 bg-emerald-100/60 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md space-y-6 relative z-10">
        {/* Header Branding */}
        <div className="text-center space-y-2">
          <div className="inline-flex w-14 h-14 rounded-2xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-500 items-center justify-center shadow-lg shadow-indigo-600/20">
            <Building2 className="w-7 h-7 text-white" />
          </div>
          <h2 className="text-2xl font-black text-slate-900 tracking-tight">PG Management Pro</h2>
          <p className="text-xs text-slate-500 font-medium">
            Complete PG business automation • Rooms, Food, Attendance & Reports
          </p>
        </div>

        {/* Card Container in Clean White */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 shadow-xl shadow-slate-200/50">
          {/* Exactly 3 Role Selector Tabs */}
          <div className="grid grid-cols-3 gap-1.5 p-1.5 bg-slate-100 border border-slate-200 rounded-2xl mb-5">
            <button
              type="button"
              onClick={() => selectRole('owner')}
              className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeRole === 'owner' ? 'bg-indigo-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Crown className="w-3.5 h-3.5" />
              <span>PG Owner</span>
            </button>
            <button
              type="button"
              onClick={() => selectRole('employee')}
              className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeRole === 'employee' ? 'bg-blue-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <Briefcase className="w-3.5 h-3.5" />
              <span>Employee</span>
            </button>
            <button
              type="button"
              onClick={() => selectRole('resident')}
              className={`py-2 px-1 text-center rounded-xl text-xs font-bold transition-all flex items-center justify-center gap-1.5 ${
                activeRole === 'resident' ? 'bg-emerald-600 text-white shadow-sm' : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              <User className="w-3.5 h-3.5" />
              <span>Resident</span>
            </button>
          </div>

          {/* Role Context Banner */}
          <div className={`p-3.5 rounded-2xl border mb-5 flex items-start gap-3 ${roleInfo.color}`}>
            <RoleIcon className="w-5 h-5 shrink-0 mt-0.5" />
            <div>
              <p className="text-xs font-bold">{roleInfo.title}</p>
              <p className="text-[11px] opacity-90 mt-0.5 leading-snug">{roleInfo.sub}</p>
            </div>
          </div>

          {/* Error Alert */}
          {error && (
            <div className="p-3 rounded-xl bg-rose-50 border border-rose-200 text-rose-700 text-xs font-semibold mb-4">
              {error}
            </div>
          )}

          {/* Owner Registration Mode or Standard Login Mode */}
          {isRegisterMode && activeRole === 'owner' ? (
            <form onSubmit={handleRegisterSubmit} className="space-y-3">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">PG Business Name</label>
                <input
                  type="text"
                  required
                  value={regData.pgName}
                  onChange={(e) => setRegData({ ...regData, pgName: e.target.value })}
                  placeholder="e.g. Sri Lakshmi PG"
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Owner Name</label>
                  <input
                    type="text"
                    required
                    value={regData.ownerName}
                    onChange={(e) => setRegData({ ...regData, ownerName: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Mobile</label>
                  <input
                    type="tel"
                    required
                    value={regData.mobile}
                    onChange={(e) => setRegData({ ...regData, mobile: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">Gmail / Email</label>
                <input
                  type="email"
                  required
                  value={regData.email}
                  onChange={(e) => setRegData({ ...regData, email: e.target.value })}
                  className="w-full px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                />
              </div>

              <div className="grid grid-cols-2 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Password</label>
                  <input
                    type="password"
                    required
                    value={regData.password}
                    onChange={(e) => setRegData({ ...regData, password: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">Confirm</label>
                  <input
                    type="password"
                    required
                    value={regData.confirmPassword}
                    onChange={(e) => setRegData({ ...regData, confirmPassword: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
              >
                {loading ? 'Creating Account...' : 'Create PG Owner Account'}
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => setIsRegisterMode(false)}
                className="w-full text-center text-xs text-slate-500 hover:text-slate-800 font-semibold pt-1"
              >
                Already registered? Back to Login
              </button>
            </form>
          ) : (
            <form onSubmit={handleLoginSubmit} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Registered Mobile or Gmail
                </label>
                <div className="relative">
                  <Phone className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="text"
                    required
                    value={loginIdentifier}
                    onChange={(e) => setLoginIdentifier(e.target.value)}
                    placeholder="e.g. 9876543210 or email"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Account Password
                </label>
                <div className="relative">
                  <Lock className="w-4 h-4 text-slate-400 absolute left-3.5 top-3" />
                  <input
                    type="password"
                    required
                    value={loginPassword}
                    onChange={(e) => setLoginPassword(e.target.value)}
                    placeholder="Enter password"
                    className="w-full pl-10 pr-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600 focus:ring-1 focus:ring-indigo-600"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full py-2.5 px-4 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center justify-center gap-2 shadow-md shadow-indigo-600/20"
              >
                {loading ? 'Signing In...' : `Sign In as ${roleInfo.title.split(' ')[1] || 'User'}`}
                <ArrowRight className="w-4 h-4" />
              </button>

              {activeRole === 'owner' && (
                <div className="text-center pt-1">
                  <button
                    type="button"
                    onClick={() => setIsRegisterMode(true)}
                    className="text-xs text-indigo-600 hover:underline font-bold"
                  >
                    New PG Owner? Register Your PG Facility →
                  </button>
                </div>
              )}
            </form>
          )}

          {/* Role Isolation Note */}
          <div className="mt-5 pt-4 border-t border-slate-100 text-[11px] text-slate-500 space-y-1">
            <p className="font-semibold text-slate-700">🔒 Strict Role-Based Security:</p>
            <p>
              • <strong>Employees</strong> cannot access confidential owner financials, recharge status, or delete rooms.
            </p>
            <p>
              • <strong>Residents</strong> can only view their own room, meal Yes/No attendance, and floor WiFi.
            </p>
          </div>

          {/* Quick Preset Demo Accounts */}
          <div className="mt-4 pt-3 border-t border-slate-100">
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block mb-2">
              Instant 1-Click Demo Accounts:
            </span>
            <div className="grid grid-cols-3 gap-2 text-xs">
              <button
                type="button"
                onClick={() => {
                  selectRole('owner');
                  setLoginIdentifier('9876543210');
                  setLoginPassword('password123');
                }}
                className="p-2 rounded-xl bg-slate-50 hover:bg-indigo-50 border border-slate-200 hover:border-indigo-300 text-left transition"
              >
                <span className="font-bold text-indigo-700 block text-[11px]">👑 Owner</span>
                <span className="text-slate-500 text-[10px]">9876543210</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  selectRole('employee');
                  setLoginIdentifier('9876543220');
                  setLoginPassword('manager123');
                }}
                className="p-2 rounded-xl bg-slate-50 hover:bg-blue-50 border border-slate-200 hover:border-blue-300 text-left transition"
              >
                <span className="font-bold text-blue-700 block text-[11px]">👔 Manager</span>
                <span className="text-slate-500 text-[10px]">9876543220</span>
              </button>
              <button
                type="button"
                onClick={() => {
                  selectRole('resident');
                  setLoginIdentifier('9876543010');
                  setLoginPassword('resident123');
                }}
                className="p-2 rounded-xl bg-slate-50 hover:bg-emerald-50 border border-slate-200 hover:border-emerald-300 text-left transition"
              >
                <span className="font-bold text-emerald-700 block text-[11px]">👤 Resident</span>
                <span className="text-slate-500 text-[10px]">Rahul</span>
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
