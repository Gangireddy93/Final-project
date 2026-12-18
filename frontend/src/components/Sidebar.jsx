import React from 'react';
import { useAuth } from '../context/AuthContext';
import {
  LayoutDashboard,
  DoorOpen,
  Users,
  CalendarCheck,
  UtensilsCrossed,
  Calculator,
  Package,
  UserCheck,
  Wifi,
  CreditCard,
  Receipt,
  AlertCircle,
  FileBarChart2,
  Sparkles,
  Bell,
  Home,
  ShieldCheck,
  Layers
} from 'lucide-react';

export default function Sidebar({ activeTab, setActiveTab, mobileOpen, setMobileOpen }) {
  const { user } = useAuth();
  const role = user?.role || 'owner';

  // Navigation Items with strict Role Permissions
  const allNavItems = [
    {
      id: 'dashboard',
      label: 'Owner Dashboard',
      icon: LayoutDashboard,
      roles: ['owner', 'admin', 'manager']
    },
    {
      id: 'resident-portal',
      label: 'Resident Portal',
      icon: Home,
      roles: ['resident']
    },
    {
      id: 'rooms',
      label: 'Room & Bed Matrix',
      icon: DoorOpen,
      roles: ['owner', 'admin', 'manager']
    },
    {
      id: 'residents',
      label: 'Resident Directory',
      icon: Users,
      roles: ['owner', 'admin', 'manager']
    },
    {
      id: 'attendance',
      label: 'Attendance & Meals',
      icon: CalendarCheck,
      roles: ['owner', 'admin', 'manager', 'food_manager', 'security']
    },
    {
      id: 'weekly-menu',
      label: 'Weekly Food Menu',
      icon: UtensilsCrossed,
      roles: ['owner', 'admin', 'food_manager', 'manager', 'resident']
    },
    {
      id: 'daily-food',
      label: 'Daily Food Engine',
      icon: Calculator,
      badge: '₹ Calc',
      roles: ['owner', 'admin', 'food_manager', 'manager']
    },
    {
      id: 'stock',
      label: 'Stock & Inventory',
      icon: Package,
      roles: ['owner', 'admin', 'food_manager']
    },
    {
      id: 'employees',
      label: 'Staff Management',
      icon: UserCheck,
      roles: ['owner', 'admin']
    },
    {
      id: 'wifi',
      label: 'WiFi & Floor Routers',
      icon: Wifi,
      roles: ['owner', 'admin', 'manager', 'resident']
    },
    {
      id: 'payments',
      label: 'Rent & Payments',
      icon: CreditCard,
      roles: ['owner', 'admin', 'accountant', 'manager', 'resident']
    },
    {
      id: 'owner-recharge',
      label: 'Owner Recharge',
      icon: Sparkles,
      badge: '₹10 / Res',
      roles: ['owner', 'admin']
    },
    {
      id: 'expenses',
      label: 'Expenses Ledger',
      icon: Receipt,
      roles: ['owner', 'admin', 'accountant']
    },
    {
      id: 'complaints',
      label: 'Complaints Desk',
      icon: AlertCircle,
      roles: ['owner', 'admin', 'manager', 'maintenance', 'resident']
    },
    {
      id: 'reports',
      label: 'P&L Reports',
      icon: FileBarChart2,
      roles: ['owner', 'admin', 'accountant']
    },
    {
      id: 'notices',
      label: 'Notice Board',
      icon: Bell,
      roles: ['owner', 'admin', 'manager', 'food_manager', 'security', 'resident']
    }
  ];

  // Filter items visible to current role
  const visibleItems = allNavItems.filter(item => item.roles.includes(role));

  return (
    <>
      {/* Mobile Backdrop */}
      {mobileOpen && (
        <div
          onClick={() => setMobileOpen(false)}
          className="fixed inset-0 bg-slate-900/50 backdrop-blur-xs z-30 lg:hidden"
        />
      )}

      {/* Sidebar Panel */}
      <aside
        className={`fixed lg:sticky top-0 lg:top-[61px] left-0 h-screen lg:h-[calc(100vh-61px)] w-64 bg-white border-r border-slate-200 z-40 transform transition-transform duration-200 ease-in-out overflow-y-auto ${
          mobileOpen ? 'translate-x-0' : '-translate-x-full lg:translate-x-0'
        }`}
      >
        <div className="p-4 space-y-5">
          {/* Property Snapshot */}
          <div className="p-3.5 rounded-2xl bg-gradient-to-br from-indigo-50/80 via-white to-slate-50 border border-indigo-100 shadow-xs">
            <div className="flex items-center justify-between mb-1">
              <span className="text-[10px] font-bold uppercase tracking-wider text-indigo-700">Sri Lakshmi PG</span>
              <span className="flex h-2 w-2 relative">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
            </div>
            <p className="text-xs font-bold text-slate-900 truncate">40 Residents • 14 Rooms</p>
            <p className="text-[11px] text-slate-500 font-medium">Logged in as: <strong className="text-indigo-600 capitalize">{role.replace('_', ' ')}</strong></p>
          </div>

          {/* Nav List */}
          <div className="space-y-1">
            <p className="px-3 text-[10px] font-bold uppercase tracking-wider text-slate-400 mb-2">
              Management Modules
            </p>
            {visibleItems.map(item => {
              const Icon = item.icon;
              const isActive = activeTab === item.id;
              return (
                <button
                  key={item.id}
                  onClick={() => {
                    setActiveTab(item.id);
                    setMobileOpen(false);
                  }}
                  className={`w-full flex items-center justify-between px-3.5 py-2.5 rounded-xl text-xs font-semibold transition-all ${
                    isActive
                      ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/20'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-slate-100'
                  }`}
                >
                  <div className="flex items-center gap-2.5">
                    <Icon className={`w-4 h-4 ${isActive ? 'text-white' : 'text-slate-400'}`} />
                    <span>{item.label}</span>
                  </div>
                  {item.badge && (
                    <span
                      className={`text-[10px] px-1.5 py-0.5 rounded-md font-bold ${
                        isActive ? 'bg-indigo-700 text-white' : 'bg-indigo-50 text-indigo-700 border border-indigo-200'
                      }`}
                    >
                      {item.badge}
                    </span>
                  )}
                </button>
              );
            })}
          </div>

          {/* Quick Support / Helpline Banner */}
          <div className="p-3 rounded-xl bg-slate-50 border border-slate-200 text-[11px] space-y-1">
            <p className="font-bold text-slate-800">PG Helpline & Security</p>
            <p className="text-slate-500">Gate Closes: 10:30 PM • 24/7 CCTV</p>
            <p className="text-indigo-600 font-mono text-[10px] font-bold">+91 9398617497</p>
          </div>
        </div>
      </aside>
    </>
  );
}
