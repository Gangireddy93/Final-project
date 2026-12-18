import React from 'react';
import { useAuth } from '../context/AuthContext';
import { Building2, LogOut, ShieldCheck, UserCheck, Sparkles, ChefHat, User, Crown } from 'lucide-react';

export default function Navbar({ onOpenChatbot }) {
  const { user, logout, switchRoleDemo } = useAuth();

  const getRoleBadge = (role) => {
    switch (role) {
      case 'owner':
        return { label: 'PG Owner (Full Access)', color: 'bg-indigo-50 text-indigo-700 border-indigo-200', icon: Crown };
      case 'admin':
        return { label: 'Master Admin', color: 'bg-purple-50 text-purple-700 border-purple-200', icon: ShieldCheck };
      case 'food_manager':
        return { label: 'Food Manager / Cook', color: 'bg-amber-50 text-amber-700 border-amber-200', icon: ChefHat };
      case 'manager':
        return { label: 'Property Manager', color: 'bg-blue-50 text-blue-700 border-blue-200', icon: UserCheck };
      case 'resident':
        return { label: 'PG Resident (Tenant)', color: 'bg-emerald-50 text-emerald-700 border-emerald-200', icon: User };
      default:
        return { label: role || 'Staff', color: 'bg-slate-100 text-slate-700 border-slate-200', icon: UserCheck };
    }
  };

  const badge = getRoleBadge(user?.role);
  const BadgeIcon = badge.icon;

  return (
    <header className="border-b border-slate-200 bg-white/95 backdrop-blur sticky top-0 z-40 px-4 lg:px-6 py-2.5 flex items-center justify-between shadow-xs">
      {/* Brand & PG Title */}
      <div className="flex items-center gap-3">
        <div className="w-10 h-10 rounded-xl bg-gradient-to-tr from-indigo-600 via-indigo-500 to-emerald-400 flex items-center justify-center shadow-md shadow-indigo-500/20 shrink-0">
          <Building2 className="w-5 h-5 text-white" />
        </div>
        <div>
          <div className="flex items-center gap-2">
            <h1 className="text-base font-bold text-slate-900 tracking-tight">PG Management Pro</h1>
            <span className="hidden sm:inline-block text-[10px] font-semibold uppercase px-2 py-0.5 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-200">
              White Edition
            </span>
          </div>
          <p className="text-xs text-slate-500 font-medium">Sri Lakshmi PG & Luxury Hostels</p>
        </div>
      </div>

      {/* Center Quick Role Switcher for Testing (Owner, Employee, Resident) */}
      <div className="hidden xl:flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl">
        <span className="text-[11px] font-semibold text-slate-500 px-2">Switch View:</span>
        <button
          onClick={() => switchRoleDemo('owner')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
            user?.role === 'owner' ? 'bg-indigo-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          👑 Owner
        </button>
        <button
          onClick={() => switchRoleDemo('manager')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
            user?.role === 'manager' ? 'bg-blue-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          👔 Employee
        </button>
        <button
          onClick={() => switchRoleDemo('food_manager')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
            user?.role === 'food_manager' ? 'bg-amber-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          🍳 Cook / Mess
        </button>
        <button
          onClick={() => switchRoleDemo('resident')}
          className={`px-2.5 py-1 rounded-lg text-xs font-semibold transition ${
            user?.role === 'resident' ? 'bg-emerald-600 text-white shadow-xs' : 'text-slate-600 hover:text-slate-900'
          }`}
        >
          👤 Resident
        </button>
      </div>

      {/* Right Controls: AI Assistant Button + User Pill + Logout */}
      <div className="flex items-center gap-2.5">
        <button
          onClick={onOpenChatbot}
          className="px-3 py-1.5 rounded-xl bg-gradient-to-r from-indigo-50 via-purple-50 to-pink-50 hover:from-indigo-100 hover:to-pink-100 border border-indigo-200 text-indigo-700 text-xs font-bold transition flex items-center gap-1.5 shadow-xs"
        >
          <Sparkles className="w-3.5 h-3.5 text-indigo-600" />
          <span className="hidden sm:inline">AI PG Assistant</span>
        </button>

        {/* User Role Badge */}
        <div className={`hidden md:flex items-center gap-1.5 px-2.5 py-1 rounded-lg border text-xs font-semibold ${badge.color}`}>
          <BadgeIcon className="w-3.5 h-3.5" />
          <span>{badge.label}</span>
        </div>

        {/* User Name Pill */}
        <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-slate-50 border border-slate-200">
          <div className="w-6 h-6 rounded-lg bg-indigo-600 text-white text-[11px] font-bold flex items-center justify-center">
            {user?.name ? user.name.charAt(0) : 'U'}
          </div>
          <span className="text-xs font-bold text-slate-800 max-w-[100px] truncate">{user?.name || 'User'}</span>
        </div>

        {/* Logout Button */}
        <button
          onClick={logout}
          className="p-2 rounded-xl bg-rose-50 hover:bg-rose-100 text-rose-600 border border-rose-200 transition"
          title="Sign Out"
        >
          <LogOut className="w-4 h-4" />
        </button>
      </div>
    </header>
  );
}
