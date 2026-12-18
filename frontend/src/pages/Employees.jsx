import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  UserCheck,
  UserPlus,
  Trash2,
  Edit,
  DollarSign,
  Briefcase,
  ShieldCheck,
  CheckCircle2,
  Phone,
  Mail,
  Receipt
} from 'lucide-react';

export default function Employees() {
  const [employees, setEmployees] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    name: '',
    mobile: '',
    email: '',
    role: 'Manager',
    salary: 15000,
    password: ''
  });

  const fetchEmployees = async () => {
    try {
      setLoading(true);
      const res = await api.getEmployees();
      setEmployees(res.employees || []);
    } catch (err) {
      console.error('Fetch employees error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchEmployees();
  }, []);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      name: '',
      mobile: '',
      email: '',
      role: 'Manager',
      salary: 15000,
      password: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (emp) => {
    setEditingId(emp._id);
    setFormData({
      name: emp.name,
      mobile: emp.mobile,
      email: emp.email || '',
      role: emp.role,
      salary: emp.salary,
      password: ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateEmployee(editingId, formData);
      } else {
        await api.addEmployee(formData);
      }
      setIsModalOpen(false);
      fetchEmployees();
    } catch (err) {
      alert(err.message || 'Operation failed.');
    }
  };

  const handlePaySalary = async (emp) => {
    if (!window.confirm(`Disburse monthly salary of ₹${emp.salary.toLocaleString('en-IN')} to ${emp.name}? This will record as an expense.`)) return;
    try {
      const res = await api.paySalary(emp._id, {
        amount: emp.salary,
        month: 'November 2026',
        paymentMethod: 'Bank Transfer'
      });
      alert(res.message);
      fetchEmployees();
    } catch (err) {
      alert(err.message || 'Salary disbursement failed.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete employee ${name} permanently?`)) return;
    try {
      await api.deleteEmployee(id);
      fetchEmployees();
    } catch (err) {
      alert(err.message || 'Failed to delete employee.');
    }
  };

  const totalMonthlyPayroll = employees.reduce((sum, e) => sum + e.salary, 0);

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <UserCheck className="w-6 h-6 text-indigo-600" />
            Employee & Staff Roster
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Role-based duties: Property Manager, Food Manager, Security, Cleaning & Accountant
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
        >
          <UserPlus className="w-4 h-4" />
          Add Employee
        </button>
      </div>

      {/* Aggregate Payroll Metrics */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Staff</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">{employees.length} Members</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Active On Duty</p>
          <p className="text-xl font-black text-emerald-600 mt-0.5">
            {employees.filter(e => e.status === 'Active').length} Active
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Monthly Payroll</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{totalMonthlyPayroll.toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Salary Status</p>
          <p className="text-xl font-black text-emerald-600 mt-0.5">Disbursed (Nov)</p>
        </div>
      </div>

      {/* Employees Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading staff records...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Staff Member</th>
                  <th className="py-3.5 px-3 font-semibold">Assigned Role</th>
                  <th className="py-3.5 px-3 font-semibold">Contact</th>
                  <th className="py-3.5 px-3 font-semibold">Monthly Salary (₹)</th>
                  <th className="py-3.5 px-3 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Payroll & Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {employees.map(emp => (
                  <tr key={emp._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2.5">
                      <div className="w-8 h-8 rounded-xl bg-indigo-50 text-indigo-700 font-black flex items-center justify-center border border-indigo-200">
                        {emp.name.charAt(0)}
                      </div>
                      <div>
                        <p>{emp.name}</p>
                        <p className="text-[10px] text-slate-400 font-medium">Joined: {new Date(emp.joiningDate).toLocaleDateString()}</p>
                      </div>
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-xs font-semibold px-2.5 py-1 rounded-lg bg-slate-100 text-slate-700 border border-slate-200">
                        {emp.role}
                      </span>
                    </td>

                    <td className="py-3 px-3 font-mono text-[11px] text-slate-700 font-medium">
                      {emp.mobile}
                    </td>

                    <td className="py-3 px-3 font-black text-emerald-600 text-sm">
                      ₹{emp.salary?.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200">
                        {emp.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => handlePaySalary(emp)}
                          className="px-2.5 py-1 rounded-lg bg-emerald-50 hover:bg-emerald-600 border border-emerald-200 text-emerald-700 hover:text-white text-[11px] font-bold transition flex items-center gap-1 shadow-xs"
                          title="Disburse Salary and log to Expenses"
                        >
                          <DollarSign className="w-3 h-3" />
                          Pay Salary
                        </button>
                        <button
                          onClick={() => handleOpenEdit(emp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition shadow-xs"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(emp._id, emp.name)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition shadow-xs"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Employee Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? 'Edit Employee Details' : 'Onboard New Staff Member'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Full Name</label>
                <input
                  type="text"
                  required
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  placeholder="e.g. Ramesh Kumar"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Mobile Phone</label>
                  <input
                    type="text"
                    required
                    value={formData.mobile}
                    onChange={(e) => setFormData({ ...formData, mobile: e.target.value })}
                    placeholder="9876543220"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Role</label>
                  <select
                    value={formData.role}
                    onChange={(e) => setFormData({ ...formData, role: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
                  >
                    <option value="Manager">Manager</option>
                    <option value="Food Manager">Food Manager / Cook</option>
                    <option value="Security">Security</option>
                    <option value="Maintenance Staff">Maintenance Staff</option>
                    <option value="Accountant">Accountant</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Monthly Salary (₹)</label>
                  <input
                    type="number"
                    value={formData.salary}
                    onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Set Password / PIN</label>
                  <input
                    type="password"
                    value={formData.password}
                    onChange={(e) => setFormData({ ...formData, password: e.target.value })}
                    placeholder="Leave empty for auto"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-indigo-500 shadow-sm"
                  />
                </div>
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-xs font-bold text-white shadow-sm transition"
                >
                  Save Employee
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
