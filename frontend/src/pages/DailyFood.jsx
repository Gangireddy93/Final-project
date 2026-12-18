import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  Calculator,
  Plus,
  Trash2,
  Edit,
  Save,
  CheckCircle2,
  Calendar,
  DollarSign,
  Utensils,
  Receipt,
  Scale
} from 'lucide-react';

export default function DailyFood() {
  const getTodayStr = () => new Date().toISOString().split('T')[0];

  const [date, setDate] = useState(getTodayStr());
  const [activeMeal, setActiveMeal] = useState('Breakfast'); // Breakfast | Lunch | Dinner
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  // Editable items state for current meal
  const [currentItems, setCurrentItems] = useState([]);
  const [headCount, setHeadCount] = useState(40);

  // New inline item form
  const [newItem, setNewItem] = useState({
    name: '',
    category: 'Vegetables',
    quantity: 1,
    unit: 'kg',
    pricePerUnit: 50
  });

  const fetchData = async () => {
    try {
      setLoading(true);
      const res = await api.getDailyFood(date);
      setData(res);

      const mealData = res.meals?.[activeMeal];
      if (mealData) {
        setCurrentItems(mealData.items || []);
        setHeadCount(mealData.headCount || 40);
      }
    } catch (err) {
      console.error('Fetch daily food error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, [date]);

  // When switching meal tabs, update items array
  useEffect(() => {
    if (data?.meals?.[activeMeal]) {
      setCurrentItems(data.meals[activeMeal].items || []);
      setHeadCount(data.meals[activeMeal].headCount || 40);
    }
  }, [activeMeal]);

  // Inline recalculation when user changes quantity or price
  const handleItemChange = (index, field, value) => {
    const updated = [...currentItems];
    updated[index][field] = value;

    const qty = Number(updated[index].quantity) || 0;
    const price = Number(updated[index].pricePerUnit) || 0;
    updated[index].total = Number((qty * price).toFixed(2));

    setCurrentItems(updated);
  };

  const handleAddItem = (e) => {
    e.preventDefault();
    if (!newItem.name.trim()) return;

    const qty = Number(newItem.quantity) || 1;
    const price = Number(newItem.pricePerUnit) || 0;
    const itemTotal = Number((qty * price).toFixed(2));

    const itemToAdd = {
      ...newItem,
      quantity: qty,
      pricePerUnit: price,
      total: itemTotal
    };

    setCurrentItems([...currentItems, itemToAdd]);
    setNewItem({
      name: '',
      category: 'Vegetables',
      quantity: 1,
      unit: 'kg',
      pricePerUnit: 50
    });
  };

  const handleDeleteItem = (index) => {
    const updated = currentItems.filter((_, i) => i !== index);
    setCurrentItems(updated);
  };

  const handleSaveMeal = async () => {
    try {
      setSaving(true);
      setMessage('');
      const res = await api.saveMealItems(activeMeal, {
        date,
        items: currentItems,
        headCount: Number(headCount)
      });
      setMessage(res.message);
      fetchData();
    } catch (err) {
      alert(err.message || 'Failed to save items.');
    } finally {
      setSaving(false);
    }
  };

  // Calculated totals for current meal
  const currentMealTotal = currentItems.reduce((sum, item) => sum + (Number(item.total) || 0), 0);
  const currentCostPerPlate = headCount > 0 ? (currentMealTotal / headCount).toFixed(2) : '0.00';

  // Overall day totals
  const breakfastTotal = data?.meals?.Breakfast?.mealTotal || (activeMeal === 'Breakfast' ? currentMealTotal : 950);
  const lunchTotal = data?.meals?.Lunch?.mealTotal || (activeMeal === 'Lunch' ? currentMealTotal : 1170);
  const dinnerTotal = data?.meals?.Dinner?.mealTotal || (activeMeal === 'Dinner' ? currentMealTotal : 1050);
  const fullDayTotal = breakfastTotal + lunchTotal + dinnerTotal;

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header & Date Selector */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <Calculator className="w-6 h-6 text-indigo-600" />
            Daily Food Cost Engine
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Real-time itemized calculation: <code className="text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded font-bold">Total = Quantity × Price</code>
          </p>
        </div>

        <div className="flex items-center gap-2 bg-white px-3.5 py-1.5 rounded-xl border border-slate-200 shadow-sm">
          <Calendar className="w-4 h-4 text-slate-500" />
          <input
            type="date"
            value={date}
            onChange={(e) => setDate(e.target.value)}
            className="bg-transparent text-xs text-slate-800 focus:outline-none font-semibold"
          />
        </div>
      </div>

      {/* Summary KPI Strip: Breakfast + Lunch + Dinner = Daily Food Expense */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div
          className={`p-4 rounded-2xl border transition cursor-pointer shadow-sm ${
            activeMeal === 'Breakfast'
              ? 'bg-amber-50/80 border-amber-300 ring-2 ring-amber-400/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
          onClick={() => setActiveMeal('Breakfast')}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold text-amber-700">🍳 Breakfast</span>
            <span className="text-[10px] font-semibold text-slate-400">35 Eaten</span>
          </div>
          <p className="text-xl font-black text-slate-900">₹{breakfastTotal.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium truncate">Idly, Sambar, Chutney, Tea</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition cursor-pointer shadow-sm ${
            activeMeal === 'Lunch'
              ? 'bg-blue-50/80 border-blue-300 ring-2 ring-blue-400/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
          onClick={() => setActiveMeal('Lunch')}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold text-blue-700">🍛 Lunch</span>
            <span className="text-[10px] font-semibold text-slate-400">38 Eaten</span>
          </div>
          <p className="text-xl font-black text-slate-900">₹{lunchTotal.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium truncate">Rice, Dal, Veg Curry, Curd</p>
        </div>

        <div
          className={`p-4 rounded-2xl border transition cursor-pointer shadow-sm ${
            activeMeal === 'Dinner'
              ? 'bg-indigo-50/80 border-indigo-300 ring-2 ring-indigo-400/20'
              : 'bg-white border-slate-200 hover:border-slate-300'
          }`}
          onClick={() => setActiveMeal('Dinner')}
        >
          <div className="flex items-center justify-between text-xs text-slate-500 mb-1">
            <span className="font-bold text-indigo-700">🍽️ Dinner</span>
            <span className="text-[10px] font-semibold text-slate-400">36 Eaten</span>
          </div>
          <p className="text-xl font-black text-slate-900">₹{dinnerTotal.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium truncate">Chapati, Paneer Curry, Rice</p>
        </div>

        <div className="p-4 rounded-2xl bg-gradient-to-br from-emerald-50 via-white to-emerald-50/30 border border-emerald-200 shadow-sm">
          <div className="flex items-center justify-between text-xs text-emerald-800 mb-1">
            <span className="font-bold uppercase tracking-wider text-[10px]">Daily Food Expense</span>
            <Receipt className="w-4 h-4 text-emerald-600" />
          </div>
          <p className="text-xl font-black text-emerald-700">₹{fullDayTotal.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 mt-1 font-medium">Total for all 3 meals</p>
        </div>
      </div>

      {/* Main Meal Workspace */}
      <div className="bg-white border border-slate-200 rounded-3xl p-6 space-y-5 shadow-sm">
        {/* Meal Header & Live Subtotals */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-100">
          <div className="flex flex-wrap items-center gap-3">
            <div className="flex items-center gap-1.5 p-1 bg-slate-100 border border-slate-200 rounded-xl">
              {['Breakfast', 'Lunch', 'Dinner'].map(meal => (
                <button
                  key={meal}
                  onClick={() => setActiveMeal(meal)}
                  className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition ${
                    activeMeal === meal
                      ? 'bg-white text-indigo-700 shadow-sm'
                      : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {meal}
                </button>
              ))}
            </div>

            <div className="flex items-center gap-2 text-xs">
              <span className="text-slate-500 font-medium">Headcount:</span>
              <input
                type="number"
                value={headCount}
                onChange={(e) => setHeadCount(Number(e.target.value) || 0)}
                className="w-16 px-2 py-1 bg-slate-50 border border-slate-200 rounded-lg text-xs text-slate-900 text-center font-bold focus:outline-none focus:border-indigo-500"
              />
              <span className="text-slate-500">Plates</span>
            </div>
          </div>

          <div className="flex items-center gap-4">
            <div className="text-right">
              <span className="text-[10px] uppercase font-bold text-slate-500 block">{activeMeal} Subtotal:</span>
              <span className="text-lg font-black text-emerald-700">₹{currentMealTotal.toLocaleString('en-IN')}</span>
              <span className="text-[11px] text-slate-500 ml-2 font-medium">(@ ₹{currentCostPerPlate}/plate)</span>
            </div>

            <button
              onClick={handleSaveMeal}
              disabled={saving}
              className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm"
            >
              <Save className="w-4 h-4" />
              {saving ? 'Saving...' : 'Save & Sync Expense'}
            </button>
          </div>
        </div>

        {message && (
          <div className="p-3 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-medium flex items-center gap-2">
            <CheckCircle2 className="w-4 h-4 text-emerald-600 shrink-0" />
            {message}
          </div>
        )}

        {/* Calculation Table */}
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                <th className="py-3 px-3 font-semibold">Item Name</th>
                <th className="py-3 px-3 font-semibold">Category</th>
                <th className="py-3 px-3 font-semibold w-24">Quantity</th>
                <th className="py-3 px-3 font-semibold w-24">Unit</th>
                <th className="py-3 px-3 font-semibold w-32">Price / Unit (₹)</th>
                <th className="py-3 px-3 font-semibold text-right w-32">Total (₹)</th>
                <th className="py-3 px-3 text-center w-12">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-700">
              {currentItems.map((item, idx) => (
                <tr key={idx} className="hover:bg-slate-50/70 transition">
                  <td className="py-2.5 px-3">
                    <input
                      type="text"
                      value={item.name}
                      onChange={(e) => handleItemChange(idx, 'name', e.target.value)}
                      className="w-full px-2.5 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 font-medium focus:outline-none focus:border-indigo-500 shadow-sm"
                    />
                  </td>

                  <td className="py-2.5 px-3">
                    <select
                      value={item.category}
                      onChange={(e) => handleItemChange(idx, 'category', e.target.value)}
                      className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
                    >
                      <option value="Grains">Grains</option>
                      <option value="Vegetables">Vegetables</option>
                      <option value="Dairy">Dairy</option>
                      <option value="Meat">Meat</option>
                      <option value="Beverage">Beverage</option>
                      <option value="Other">Other</option>
                    </select>
                  </td>

                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.quantity}
                      onChange={(e) => handleItemChange(idx, 'quantity', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 text-center font-bold focus:outline-none focus:border-indigo-500 shadow-sm"
                    />
                  </td>

                  <td className="py-2.5 px-3">
                    <select
                      value={item.unit}
                      onChange={(e) => handleItemChange(idx, 'unit', e.target.value)}
                      className="px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
                    >
                      <option value="kg">kg</option>
                      <option value="L">L</option>
                      <option value="pcs">pcs</option>
                      <option value="packet">packet</option>
                      <option value="cup">cup</option>
                    </select>
                  </td>

                  <td className="py-2.5 px-3">
                    <input
                      type="number"
                      min="0"
                      step="any"
                      value={item.pricePerUnit}
                      onChange={(e) => handleItemChange(idx, 'pricePerUnit', e.target.value)}
                      className="w-full px-2 py-1.5 bg-white border border-slate-200 rounded-lg text-xs text-slate-900 text-center font-bold focus:outline-none focus:border-indigo-500 shadow-sm"
                    />
                  </td>

                  <td className="py-2.5 px-3 text-right font-black text-emerald-700 text-sm">
                    ₹{item.total?.toLocaleString('en-IN')}
                  </td>

                  <td className="py-2.5 px-3 text-center">
                    <button
                      onClick={() => handleDeleteItem(idx)}
                      className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 transition"
                      title="Remove item"
                    >
                      <Trash2 className="w-3.5 h-3.5" />
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {/* Add Item Quick Row */}
        <form onSubmit={handleAddItem} className="p-4 rounded-2xl bg-slate-50 border border-slate-200 space-y-3">
          <p className="text-xs font-bold text-slate-800 flex items-center gap-1.5">
            <Plus className="w-3.5 h-3.5 text-indigo-600" />
            Add Food Item Row
          </p>
          <div className="grid grid-cols-1 sm:grid-cols-5 gap-2.5">
            <input
              type="text"
              required
              value={newItem.name}
              onChange={(e) => setNewItem({ ...newItem, name: e.target.value })}
              placeholder="e.g. Sona Masoori Rice, Tomatoes"
              className="sm:col-span-2 px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
            />
            <div className="grid grid-cols-2 gap-1.5">
              <input
                type="number"
                min="0.1"
                step="any"
                value={newItem.quantity}
                onChange={(e) => setNewItem({ ...newItem, quantity: e.target.value })}
                placeholder="Qty"
                className="px-2 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 text-center focus:outline-none focus:border-indigo-500 shadow-sm font-bold"
              />
              <select
                value={newItem.unit}
                onChange={(e) => setNewItem({ ...newItem, unit: e.target.value })}
                className="px-2 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm"
              >
                <option value="kg">kg</option>
                <option value="L">L</option>
                <option value="pcs">pcs</option>
                <option value="packet">packet</option>
                <option value="cup">cup</option>
              </select>
            </div>
            <input
              type="number"
              min="0"
              step="any"
              value={newItem.pricePerUnit}
              onChange={(e) => setNewItem({ ...newItem, pricePerUnit: e.target.value })}
              placeholder="₹ Rate / unit"
              className="px-3 py-2 bg-white border border-slate-200 rounded-xl text-xs text-slate-900 text-center focus:outline-none focus:border-indigo-500 shadow-sm font-bold"
            />
            <button
              type="submit"
              className="py-2 px-4 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-sm"
            >
              <Plus className="w-3.5 h-3.5" />
              Add Item
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
