const BASE_URL = '/api';

const request = async (endpoint, options = {}) => {
  const token = localStorage.getItem('pg_pro_token');
  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers || {})
  };

  try {
    const res = await fetch(`${BASE_URL}${endpoint}`, {
      ...options,
      headers
    });

    const data = await res.json().catch(() => ({}));

    if (!res.ok) {
      throw new Error(data.message || `Request failed with status ${res.status}`);
    }

    return data;
  } catch (err) {
    console.error(`API Error [${endpoint}]:`, err.message);
    throw err;
  }
};

export const api = {
  // Auth
  login: (credentials) => request('/auth/login', { method: 'POST', body: JSON.stringify(credentials) }),
  registerOwner: (data) => request('/auth/register-owner', { method: 'POST', body: JSON.stringify(data) }),
  getMe: () => request('/auth/me'),

  // Dashboard
  getDashboardSummary: () => request('/dashboard/summary'),

  // Rooms
  getRooms: () => request('/rooms'),
  addRoom: (data) => request('/rooms', { method: 'POST', body: JSON.stringify(data) }),
  updateRoom: (id, data) => request(`/rooms/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteRoom: (id) => request(`/rooms/${id}`, { method: 'DELETE' }),

  // Residents
  getResidents: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/residents${query ? `?${query}` : ''}`);
  },
  getResidentById: (id) => request(`/residents/${id}`),
  addResident: (data) => request('/residents', { method: 'POST', body: JSON.stringify(data) }),
  updateResident: (id, data) => request(`/residents/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  submitVacateNotice: (id, data) => request(`/residents/${id}/vacate-notice`, { method: 'POST', body: JSON.stringify(data) }),
  renewResident: (id) => request(`/residents/${id}/renew`, { method: 'POST' }),
  vacateResident: (id) => request(`/residents/${id}/vacate`, { method: 'POST' }),
  deleteResident: (id) => request(`/residents/${id}`, { method: 'DELETE' }),

  // Food Management
  getWeeklyMenu: () => request('/food/weekly-menu'),
  updateWeeklyMenu: (data) => request('/food/weekly-menu', { method: 'PUT', body: JSON.stringify(data) }),
  resetWeeklyMenu: () => request('/food/weekly-menu/reset', { method: 'POST' }),
  getDailyFood: (date) => request(`/food/daily${date ? `?date=${date}` : ''}`),
  saveMealItems: (meal, data) => request(`/food/daily/${meal}`, { method: 'POST', body: JSON.stringify(data) }),

  // Attendance
  getAttendance: (date) => request(`/attendance${date ? `?date=${date}` : ''}`),
  getMyTodayMeals: () => request('/attendance/my-today-meals'),
  getMyAttendanceHistory: () => request('/attendance/my-history'),
  toggleMyMeal: (data) => request('/attendance/my-meal-toggle', { method: 'POST', body: JSON.stringify(data) }),
  updateAttendance: (id, data) => request(`/attendance/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  bulkUpdateAttendance: (data) => request('/attendance/bulk-update', { method: 'POST', body: JSON.stringify(data) }),

  // Employees
  getEmployees: () => request('/employees'),
  addEmployee: (data) => request('/employees', { method: 'POST', body: JSON.stringify(data) }),
  updateEmployee: (id, data) => request(`/employees/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  paySalary: (id, data) => request(`/employees/${id}/pay-salary`, { method: 'POST', body: JSON.stringify(data) }),
  deleteEmployee: (id) => request(`/employees/${id}`, { method: 'DELETE' }),

  // WiFi & Floor Routers
  getWiFi: () => request('/wifi'),
  updateWiFi: (data) => request('/wifi', { method: 'PUT', body: JSON.stringify(data) }),
  saveFloorRouter: (data) => request('/wifi/floor-router', { method: 'POST', body: JSON.stringify(data) }),
  deleteFloorRouter: (id) => request(`/wifi/floor-router/${id}`, { method: 'DELETE' }),
  recordWiFiRecharge: (data) => request('/wifi/recharge', { method: 'POST', body: JSON.stringify(data) }),

  // Payments & UPI (Resident Rent Collection)
  getPayments: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/payments${query ? `?${query}` : ''}`);
  },
  addPayment: (data) => request('/payments', { method: 'POST', body: JSON.stringify(data) }),
  updatePayment: (id, data) => request(`/payments/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  getUPIIntent: (params) => {
    const query = new URLSearchParams(params).toString();
    return request(`/payments/upi-intent?${query}`);
  },

  // Owner SaaS Platform Recharge (₹10/resident to 9398617497-2@ybl)
  getOwnerRechargeStatus: () => request('/owner-recharge/status'),
  createRechargeIntent: (data) => request('/owner-recharge/create-intent', { method: 'POST', body: JSON.stringify(data) }),
  verifyAndActivateRecharge: (data) => request('/owner-recharge/verify-and-activate', { method: 'POST', body: JSON.stringify(data) }),

  // Expenses
  getExpenses: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/expenses${query ? `?${query}` : ''}`);
  },
  addExpense: (data) => request('/expenses', { method: 'POST', body: JSON.stringify(data) }),
  updateExpense: (id, data) => request(`/expenses/${id}`, { method: 'PUT', body: JSON.stringify(data) }),
  deleteExpense: (id) => request(`/expenses/${id}`, { method: 'DELETE' }),

  // Complaints
  getComplaints: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/complaints${query ? `?${query}` : ''}`);
  },
  addComplaint: (data) => request('/complaints', { method: 'POST', body: JSON.stringify(data) }),
  updateComplaint: (id, data) => request(`/complaints/${id}`, { method: 'PUT', body: JSON.stringify(data) }),

  // Reports
  getReports: (params = {}) => {
    const query = new URLSearchParams(params).toString();
    return request(`/reports${query ? `?${query}` : ''}`);
  },

  // Stock
  getStock: () => request('/stock'),
  saveStockItem: (data) => request('/stock', { method: 'POST', body: JSON.stringify(data) }),
  deleteStockItem: (id) => request(`/stock/${id}`, { method: 'DELETE' }),

  // Notices
  getNotices: () => request('/notices'),
  addNotice: (data) => request('/notices', { method: 'POST', body: JSON.stringify(data) }),
  deleteNotice: (id) => request(`/notices/${id}`, { method: 'DELETE' }),

  // AI Chatbot
  askChatbot: (message) => request('/chatbot/ask', { method: 'POST', body: JSON.stringify({ message }) })
};
