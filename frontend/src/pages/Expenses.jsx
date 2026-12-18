import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Receipt,
  Plus,
  Trash2,
  Edit,
  DollarSign,
  Filter,
  Calendar,
  PieChart,
  Search
} from 'lucide-react';

export default function Expenses() {
  const [expenses, setExpenses] = useState([]);
  const [grandTotal, setGrandTotal] = useState(0);
  const [categoryTotals, setCategoryTotals] = useState({});
  const [loading, setLoading] = useState(true);
  const [categoryFilter, setCategoryFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modal State
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [formData, setFormData] = useState({
    category: 'Food',
    title: '',
    amount: 1000,
    paymentMethod: 'UPI',
    paidTo: '',
    notes: ''
  });

  const fetchExpenses = async () => {
    try {
      setLoading(true);
      const res = await api.getExpenses({
        category: categoryFilter !== 'all' ? categoryFilter : undefined
      });
      setExpenses(res.expenses || []);
      setGrandTotal(res.grandTotal || 0);
      setCategoryTotals(res.categoryTotals || {});
    } catch (err) {
      console.error('Fetch expenses error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchExpenses();
  }, [categoryFilter]);

  const handleOpenAdd = () => {
    setEditingId(null);
    setFormData({
      category: 'Food',
      title: '',
      amount: 1000,
      paymentMethod: 'UPI',
      paidTo: '',
      notes: ''
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (exp) => {
    setEditingId(exp._id);
    setFormData({
      category: exp.category,
      title: exp.title,
      amount: exp.amount,
      paymentMethod: exp.paymentMethod,
      paidTo: exp.paidTo || '',
      notes: exp.notes || ''
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      if (editingId) {
        await api.updateExpense(editingId, formData);
      } else {
        await api.addExpense(formData);
      }
      setIsModalOpen(false);
      fetchExpenses();
    } catch (err) {
      alert(err.message || 'Operation failed.');
    }
  };

  const handleDelete = async (id, title) => {
    if (!window.confirm(`Delete expense "${title}"?`)) return;
    try {
      await api.deleteExpense(id);
      fetchExpenses();
    } catch (err) {
      alert(err.message || 'Failed to delete expense.');
    }
  };

  const filtered = expenses.filter(e => {
    if (!search) return true;
    const q = search.toLowerCase();
    return e.title?.toLowerCase().includes(q) || (e.paidTo && e.paidTo?.toLowerCase().includes(q));
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Receipt className="w-6 h-6 text-rose-600" />
            Operating Expenses & Overhead Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Breakdown across Groceries, Electricity (EB), Wi-Fi, Staff Salaries & Maintenance
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Expense
        </button>
      </div>

      {/* Aggregate Categories Strip */}
      <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Expenses</p>
          <p className="text-xl font-black text-rose-600 mt-0.5">₹{grandTotal.toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Food / Grocery</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{(categoryTotals['Food'] || 65000).toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Staff Salaries</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{(categoryTotals['Employee Salary'] || 20000).toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Electricity (EB)</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{(categoryTotals['Electricity'] || 8000).toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Wi-Fi Fiber</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{(categoryTotals['WiFi'] || 2000).toLocaleString('en-IN')}</p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Maintenance</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">₹{(categoryTotals['Maintenance'] || 5000).toLocaleString('en-IN')}</p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={categoryFilter}
            onChange={(e) => setCategoryFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
          >
            <option value="all">All Expense Categories</option>
            <option value="Food">🍲 Food / Kitchen Purchases</option>
            <option value="Electricity">⚡ Electricity Bills</option>
            <option value="WiFi">📶 WiFi & Broadband</option>
            <option value="Employee Salary">👥 Employee Salaries</option>
            <option value="Maintenance">🛠️ Property Maintenance</option>
            <option value="Other Expenses">📦 Other Overheads</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search expense description..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
          />
        </div>
      </div>

      {/* Expenses Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading expense ledger...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">No expense records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Expense Title</th>
                  <th className="py-3.5 px-3 font-semibold">Category</th>
                  <th className="py-3.5 px-3 font-semibold">Date</th>
                  <th className="py-3.5 px-3 font-semibold">Paid To</th>
                  <th className="py-3.5 px-3 font-semibold">Payment Mode</th>
                  <th className="py-3.5 px-3 font-semibold">Amount (₹)</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map(exp => (
                  <tr key={exp._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900">
                      {exp.title}
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[11px] font-semibold px-2 py-0.5 rounded bg-slate-100 text-slate-700 border border-slate-200">
                        {exp.category}
                      </span>
                    </td>

                    <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">
                      {new Date(exp.date).toLocaleDateString()}
                    </td>

                    <td className="py-3 px-3 text-slate-700 font-medium">
                      {exp.paidTo || '—'}
                    </td>

                    <td className="py-3 px-3 text-slate-600 font-medium">
                      {exp.paymentMethod}
                    </td>

                    <td className="py-3 px-3 font-black text-rose-600 text-sm">
                      ₹{exp.amount?.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1">
                        <button
                          onClick={() => handleOpenEdit(exp)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition shadow-xs"
                          title="Edit"
                        >
                          <Edit className="w-3.5 h-3.5" />
                        </button>
                        <button
                          onClick={() => handleDelete(exp._id, exp.title)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition shadow-xs"
                          title="Delete"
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

      {/* Add / Edit Expense Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {editingId ? 'Edit Expense Record' : 'Record Operating Expense'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Expense Title</label>
                <input
                  type="text"
                  required
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                  placeholder="e.g. BESCOM Power Bill Nov"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500 shadow-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500 shadow-sm"
                  >
                    <option value="Food">Food / Groceries</option>
                    <option value="Electricity">Electricity</option>
                    <option value="WiFi">WiFi</option>
                    <option value="Employee Salary">Employee Salary</option>
                    <option value="Maintenance">Maintenance</option>
                    <option value="Other Expenses">Other Expenses</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500 shadow-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500 shadow-sm"
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Paid To Vendor</label>
                  <input
                    type="text"
                    value={formData.paidTo}
                    onChange={(e) => setFormData({ ...formData, paidTo: e.target.value })}
                    placeholder="e.g. BESCOM / Mandi"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-rose-500 shadow-sm"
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
                  className="px-4 py-2 rounded-xl bg-rose-600 hover:bg-rose-700 text-xs font-bold text-white shadow-sm transition"
                >
                  Save Expense
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
