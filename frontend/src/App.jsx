import React, { useState } from 'react';
import { useAuth } from './context/AuthContext';
import Navbar from './components/Navbar';
import Sidebar from './components/Sidebar';
import ChatbotModal from './components/ChatbotModal';

import Login from './pages/Login';
import OwnerDashboard from './pages/OwnerDashboard';
import ResidentPortal from './pages/ResidentPortal';
import Rooms from './pages/Rooms';
import Residents from './pages/Residents';
import Attendance from './pages/Attendance';
import WeeklyMenu from './pages/WeeklyMenu';
import DailyFood from './pages/DailyFood';
import FoodStock from './pages/FoodStock';
import Employees from './pages/Employees';
import WifiPage from './pages/Wifi';
import Payments from './pages/Payments';
import Expenses from './pages/Expenses';
import Complaints from './pages/Complaints';
import Reports from './pages/Reports';
import Notices from './pages/Notices';
import OwnerRecharge from './pages/OwnerRecharge';

import { Menu, Sparkles, ShieldAlert, ArrowLeft } from 'lucide-react';

export default function App() {
  const { user, loading } = useAuth();

  const [activeTab, setActiveTab] = useState('dashboard');
  const [chatbotOpen, setChatbotOpen] = useState(false);
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);

  // If loading session
  if (loading) {
    return (
      <div className="min-h-screen bg-slate-50 flex items-center justify-center text-slate-500 text-xs">
        <div className="text-center space-y-3">
          <div className="w-10 h-10 border-4 border-indigo-600 border-t-transparent rounded-full animate-spin mx-auto" />
          <p className="font-semibold">Connecting to PG Management Pro...</p>
        </div>
      </div>
    );
  }

  // If not logged in, show Login & Register
  if (!user) {
    return <Login />;
  }

  // Adjust default tab when resident logs in
  if (user.role === 'resident' && activeTab === 'dashboard') {
    return (
      <AuthenticatedShell
        activeTab="resident-portal"
        setActiveTab={setActiveTab}
        chatbotOpen={chatbotOpen}
        setChatbotOpen={setChatbotOpen}
        mobileSidebarOpen={mobileSidebarOpen}
        setMobileSidebarOpen={setMobileSidebarOpen}
      />
    );
  }

  return (
    <AuthenticatedShell
      activeTab={activeTab}
      setActiveTab={setActiveTab}
      chatbotOpen={chatbotOpen}
      setChatbotOpen={setChatbotOpen}
      mobileSidebarOpen={mobileSidebarOpen}
      setMobileSidebarOpen={setMobileSidebarOpen}
    />
  );
}

function AuthenticatedShell({
  activeTab,
  setActiveTab,
  chatbotOpen,
  setChatbotOpen,
  mobileSidebarOpen,
  setMobileSidebarOpen
}) {
  const { user } = useAuth();
  const userRole = user?.role || 'owner';

  // Role Permissions Matrix
  const rolePermissions = {
    'dashboard': ['owner', 'admin', 'manager'],
    'resident-portal': ['resident', 'owner', 'admin'],
    'rooms': ['owner', 'admin', 'manager'],
    'residents': ['owner', 'admin', 'manager'],
    'attendance': ['owner', 'admin', 'manager', 'food_manager', 'security'],
    'weekly-menu': ['owner', 'admin', 'food_manager', 'manager', 'resident'],
    'daily-food': ['owner', 'admin', 'food_manager', 'manager'],
    'stock': ['owner', 'admin', 'food_manager'],
    'employees': ['owner', 'admin'],
    'wifi': ['owner', 'admin', 'manager', 'resident'],
    'payments': ['owner', 'admin', 'accountant', 'manager', 'resident'],
    'owner-recharge': ['owner', 'admin'],
    'expenses': ['owner', 'admin', 'accountant'],
    'complaints': ['owner', 'admin', 'manager', 'maintenance', 'resident'],
    'reports': ['owner', 'admin', 'accountant'],
    'notices': ['owner', 'admin', 'manager', 'food_manager', 'security', 'resident']
  };

  const isAllowed = rolePermissions[activeTab]?.includes(userRole);

  const renderActiveView = () => {
    if (!isAllowed) {
      return (
        <div className="p-8 max-w-lg mx-auto my-12 bg-white border border-slate-200 rounded-3xl text-center space-y-4 shadow-sm animate-fade-in">
          <div className="w-12 h-12 rounded-2xl bg-amber-50 text-amber-600 border border-amber-200 flex items-center justify-center mx-auto">
            <ShieldAlert className="w-6 h-6" />
          </div>
          <div>
            <h3 className="text-base font-bold text-slate-900">Module Access Restricted</h3>
            <p className="text-xs text-slate-600 mt-1 leading-relaxed">
              Your logged-in role (<strong className="text-indigo-600 capitalize">{userRole.replace('_', ' ')}</strong>) does not have access permissions for this confidential owner or financial module.
            </p>
          </div>
          <button
            onClick={() => setActiveTab(userRole === 'resident' ? 'resident-portal' : 'dashboard')}
            className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white rounded-xl text-xs font-bold transition flex items-center gap-1.5 mx-auto shadow-sm"
          >
            <ArrowLeft className="w-4 h-4" />
            Go to My Authorized View
          </button>
        </div>
      );
    }

    switch (activeTab) {
      case 'dashboard':
        return <OwnerDashboard onNavigate={setActiveTab} onOpenChatbot={() => setChatbotOpen(true)} />;
      case 'resident-portal':
        return <ResidentPortal onOpenChatbot={() => setChatbotOpen(true)} onNavigate={setActiveTab} />;
      case 'rooms':
        return <Rooms onNavigate={setActiveTab} />;
      case 'residents':
        return <Residents />;
      case 'attendance':
        return <Attendance />;
      case 'weekly-menu':
        return <WeeklyMenu />;
      case 'daily-food':
        return <DailyFood />;
      case 'stock':
        return <FoodStock />;
      case 'employees':
        return <Employees />;
      case 'wifi':
        return <WifiPage />;
      case 'payments':
        return <Payments />;
      case 'owner-recharge':
        return <OwnerRecharge onNavigate={setActiveTab} />;
      case 'expenses':
        return <Expenses />;
      case 'complaints':
        return <Complaints />;
      case 'reports':
        return <Reports />;
      case 'notices':
        return <Notices />;
      default:
        return <OwnerDashboard onNavigate={setActiveTab} onOpenChatbot={() => setChatbotOpen(true)} />;
    }
  };

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex flex-col antialiased selection:bg-indigo-500 selection:text-white">
      {/* Top Navbar */}
      <Navbar onOpenChatbot={() => setChatbotOpen(true)} />

      {/* Mobile Subheader Bar */}
      <div className="lg:hidden px-4 py-2 bg-white border-b border-slate-200 flex items-center justify-between">
        <button
          onClick={() => setMobileSidebarOpen(true)}
          className="p-2 rounded-xl bg-slate-50 border border-slate-200 text-slate-700 flex items-center gap-2 text-xs font-semibold"
        >
          <Menu className="w-4 h-4 text-indigo-600" />
          <span>Modules</span>
        </button>

        <button
          onClick={() => setChatbotOpen(true)}
          className="px-3 py-1.5 rounded-xl bg-indigo-50 text-indigo-700 border border-indigo-200 text-xs font-bold flex items-center gap-1.5"
        >
          <Sparkles className="w-3.5 h-3.5" />
          AI Assistant
        </button>
      </div>

      {/* Main Body with Sidebar + Content Area */}
      <div className="flex-1 flex w-full">
        <Sidebar
          activeTab={activeTab}
          setActiveTab={setActiveTab}
          mobileOpen={mobileSidebarOpen}
          setMobileOpen={setMobileSidebarOpen}
        />

        {/* Dynamic Main Workspace Area */}
        <main className="flex-1 p-4 sm:p-6 lg:p-8 max-w-7xl mx-auto w-full overflow-x-hidden">
          {renderActiveView()}
        </main>
      </div>

      {/* Floating Chatbot Assistant */}
      <ChatbotModal isOpen={chatbotOpen} onClose={() => setChatbotOpen(false)} />
    </div>
  );
}
