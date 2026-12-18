import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Package,
  Plus,
  Trash2,
  Edit,
  AlertTriangle,
  CheckCircle2,
  Scale
} from 'lucide-react';

export default function FoodStock() {
  const [stock, setStock] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);

  const [formData, setFormData] = useState({
    itemName: '',
    unit: 'kg',
    openingStock: 50,
    purchased: 20,
    used: 15,
    minAlertThreshold: 10
  });

  const fetchStock = async () => {
    try {
      setLoading(true);
      const res = await api.getStock();
      setStock(res.stock || []);
    } catch (err) {
      console.error('Fetch stock error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStock();
  }, []);

  const handleOpenAdd = () => {
    setEditingItem(null);
    setFormData({
      itemName: '',
      unit: 'kg',
      openingStock: 50,
      purchased: 20,
      used: 15,
      minAlertThreshold: 10
    });
    setIsModalOpen(true);
  };

  const handleOpenEdit = (item) => {
    setEditingItem(item);
    setFormData({
      itemName: item.itemName,
      unit: item.unit,
      openingStock: item.openingStock,
      purchased: item.purchased,
      used: item.used,
      minAlertThreshold: item.minAlertThreshold
    });
    setIsModalOpen(true);
  };

  const handleSave = async (e) => {
    e.preventDefault();
    try {
      await api.saveStockItem({
        id: editingItem?._id,
        ...formData
      });
      setIsModalOpen(false);
      fetchStock();
    } catch (err) {
      alert(err.message || 'Failed to save stock item.');
    }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete ${name} from stock inventory?`)) return;
    try {
      await api.deleteStockItem(id);
      fetchStock();
    } catch (err) {
      alert(err.message || 'Failed to delete stock item.');
    }
  };

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Package className="w-6 h-6 text-amber-600" />
            Kitchen Food Stock & Inventory Ledger
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Opening Stock + Purchased - Used = Remaining Stock balance calculation
          </p>
        </div>

        <button
          onClick={handleOpenAdd}
          className="px-4 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
        >
          <Plus className="w-4 h-4" />
          Add Stock Item
        </button>
      </div>

      {/* Stock Cards / Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading stock inventory...</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Item Name</th>
                  <th className="py-3.5 px-3 font-semibold">Opening Stock</th>
                  <th className="py-3.5 px-3 font-semibold">Purchased (+)</th>
                  <th className="py-3.5 px-3 font-semibold">Used (-)</th>
                  <th className="py-3.5 px-3 font-semibold">Remaining Stock</th>
                  <th className="py-3.5 px-3 font-semibold">Threshold Alert</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {stock.map(item => {
                  const isLow = item.remaining <= item.minAlertThreshold;
                  return (
                    <tr key={item._id} className="hover:bg-slate-50/70 transition">
                      <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                        <div className="w-7 h-7 rounded-lg bg-amber-50 text-amber-700 font-black flex items-center justify-center text-xs border border-amber-200">
                          <Scale className="w-3.5 h-3.5" />
                        </div>
                        {item.itemName}
                      </td>

                      <td className="py-3 px-3 text-slate-700 font-medium">
                        {item.openingStock} {item.unit}
                      </td>

                      <td className="py-3 px-3 font-black text-emerald-600">
                        +{item.purchased} {item.unit}
                      </td>

                      <td className="py-3 px-3 font-black text-rose-600">
                        -{item.used} {item.unit}
                      </td>

                      <td className="py-3 px-3">
                        <span className="text-base font-black text-slate-900">
                          {item.remaining} {item.unit}
                        </span>
                      </td>

                      <td className="py-3 px-3">
                        {isLow ? (
                          <span className="text-[10px] font-bold px-2 py-0.5 rounded-full bg-rose-50 text-rose-700 border border-rose-200 flex items-center gap-1 w-max">
                            <AlertTriangle className="w-3 h-3" /> Low Stock ({item.minAlertThreshold} {item.unit})
                          </span>
                        ) : (
                          <span className="text-[10px] font-semibold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 flex items-center gap-1 w-max">
                            <CheckCircle2 className="w-3 h-3" /> Sufficient
                          </span>
                        )}
                      </td>

                      <td className="py-3 px-4 text-right">
                        <div className="flex items-center justify-end gap-1">
                          <button
                            onClick={() => handleOpenEdit(item)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-slate-900 hover:bg-slate-100 border border-slate-200 transition shadow-xs"
                          >
                            <Edit className="w-3.5 h-3.5" />
                          </button>
                          <button
                            onClick={() => handleDelete(item._id, item.itemName)}
                            className="p-1.5 rounded-lg text-slate-500 hover:text-rose-600 hover:bg-rose-50 border border-slate-200 transition shadow-xs"
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {/* Add / Edit Stock Modal */}
      {isModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">
              {editingItem ? 'Update Stock Item' : 'Add Kitchen Grocery Item'}
            </h3>

            <form onSubmit={handleSave} className="space-y-3.5">
              <div className="grid grid-cols-3 gap-3">
                <div className="col-span-2">
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Item Name</label>
                  <input
                    type="text"
                    required
                    value={formData.itemName}
                    onChange={(e) => setFormData({ ...formData, itemName: e.target.value })}
                    placeholder="e.g. Rice, Dal, Oil"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Unit</label>
                  <select
                    value={formData.unit}
                    onChange={(e) => setFormData({ ...formData, unit: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500 shadow-sm font-medium"
                  >
                    <option value="kg">kg</option>
                    <option value="L">L</option>
                    <option value="packets">packets</option>
                    <option value="cylinders">cylinders</option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-2">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Opening Stock</label>
                  <input
                    type="number"
                    value={formData.openingStock}
                    onChange={(e) => setFormData({ ...formData, openingStock: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 text-center focus:outline-none focus:border-amber-500 shadow-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Purchased (+)</label>
                  <input
                    type="number"
                    value={formData.purchased}
                    onChange={(e) => setFormData({ ...formData, purchased: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 text-center focus:outline-none focus:border-amber-500 shadow-sm font-bold"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Used (-)</label>
                  <input
                    type="number"
                    value={formData.used}
                    onChange={(e) => setFormData({ ...formData, used: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 text-center focus:outline-none focus:border-amber-500 shadow-sm font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Low Stock Alert Threshold</label>
                <input
                  type="number"
                  value={formData.minAlertThreshold}
                  onChange={(e) => setFormData({ ...formData, minAlertThreshold: e.target.value })}
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-amber-500 shadow-sm font-bold"
                />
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
                  className="px-4 py-2 rounded-xl bg-amber-600 hover:bg-amber-700 text-white text-xs font-bold shadow-sm transition"
                >
                  Save Stock Item
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
