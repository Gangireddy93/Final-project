import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  FileBarChart2,
  Printer,
  Download,
  Calendar,
  TrendingUp,
  Receipt,
  Utensils,
  DollarSign,
  FileSpreadsheet,
  AlertTriangle,
  Users,
  LogOut,
  Clock
} from 'lucide-react';

export default function Reports() {
  const [period, setPeriod] = useState('monthly');
  const [report, setReport] = useState(null);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    try {
      setLoading(true);
      const res = await api.getReports({ period });
      setReport(res);
    } catch (err) {
      console.error('Fetch reports error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchReports();
  }, [period]);

  const handleExportCSV = () => {
    if (!report) return;

    let csvContent = "data:text/csv;charset=utf-8,";
    csvContent += "=== SRI LAKSHMI PG - FINANCIAL, DUE PAYMENT & VACATE REPORT ===\n\n";

    // Financials
    csvContent += "CATEGORY,AMOUNT (INR)\n";
    csvContent += `Room Rent Income,${report.incomeReport.roomRentIncome}\n`;
    csvContent += `Other Income,${report.incomeReport.otherIncome}\n`;
    csvContent += `TOTAL INCOME,${report.incomeReport.totalIncome}\n\n`;

    csvContent += "EXPENSES,AMOUNT (INR)\n";
    csvContent += `Food Groceries,${report.expenseReport.food}\n`;
    csvContent += `Electricity (EB),${report.expenseReport.electricity}\n`;
    csvContent += `WiFi Internet,${report.expenseReport.wifi}\n`;
    csvContent += `Employee Salaries,${report.expenseReport.salaries}\n`;
    csvContent += `Maintenance & Repairs,${report.expenseReport.maintenance}\n`;
    csvContent += `Other Consumables,${report.expenseReport.other}\n`;
    csvContent += `TOTAL OPERATING EXPENSES,${report.expenseReport.totalExpenses}\n\n`;
    csvContent += `NET PROFIT,${report.netProfit}\n`;
    csvContent += `NET PROFIT MARGIN,${report.profitMargin}%\n\n`;

    // Pending Dues
    csvContent += "=== PENDING DUE PAYMENTS REPORT ===\n";
    csvContent += "RESIDENT,ROOM,AMOUNT DUE,MONTH,DUE DATE\n";
    report.pendingReport?.dueResidents?.forEach(d => {
      csvContent += `${d.residentName},${d.roomNumber},${d.amount},${d.month},${new Date(d.dueDate).toLocaleDateString()}\n`;
    });
    csvContent += `TOTAL PENDING AMOUNT,,,${report.pendingReport?.totalPendingAmount}\n\n`;

    // Food Table
    csvContent += "=== WEEKLY FOOD EXPENSE REPORT ===\n";
    csvContent += "DAY,BREAKFAST,LUNCH,DINNER,TOTAL\n";
    report.weeklyFoodTable?.forEach(row => {
      csvContent += `${row.day},${row.breakfast},${row.lunch},${row.dinner},${row.total}\n`;
    });
    csvContent += `WEEKLY TOTAL,,,,${report.weeklyFoodExpenseTotal}\n`;

    const encodedUri = encodeURI(csvContent);
    const link = document.createElement("a");
    link.setAttribute("href", encodedUri);
    link.setAttribute("download", `PG_Financial_Report_${period}_2026.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const rep = report || {
    incomeReport: { roomRentIncome: 200000, otherIncome: 5000, totalIncome: 205000 },
    expenseReport: { food: 65000, electricity: 8000, wifi: 2000, salaries: 20000, maintenance: 5000, other: 3000, totalExpenses: 103000 },
    netProfit: 102000,
    profitMargin: '49.8',
    weeklyFoodTable: [
      { day: 'Monday', breakfast: 950, lunch: 1170, dinner: 1050, total: 3170 },
      { day: 'Tuesday', breakfast: 800, lunch: 1200, dinner: 1100, total: 3100 },
      { day: 'Wednesday', breakfast: 900, lunch: 1150, dinner: 1000, total: 3050 },
      { day: 'Thursday', breakfast: 850, lunch: 1100, dinner: 1050, total: 3000 },
      { day: 'Friday', breakfast: 950, lunch: 1300, dinner: 1200, total: 3450 },
      { day: 'Saturday', breakfast: 800, lunch: 1150, dinner: 1100, total: 3050 },
      { day: 'Sunday', breakfast: 1000, lunch: 1400, dinner: 1250, total: 3650 }
    ],
    weeklyFoodExpenseTotal: 21470,
    pendingReport: {
      totalPendingAmount: 14000,
      totalPendingCount: 2,
      dueResidents: [
        { id: '1', residentName: 'Vikas Verma', roomNumber: '202', amount: 7000, month: 'Nov 2026', dueDate: new Date() },
        { id: '2', residentName: 'Sanjay Reddy', roomNumber: '301', amount: 7000, month: 'Nov 2026', dueDate: new Date() }
      ]
    },
    occupancyReport: { active: 40, onNotice: 1, vacated: 2, totalTracked: 42 }
  };

  return (
    <div className="space-y-6 animate-fade-in print:text-black print:bg-white">
      {/* Top Header & Actions */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 print:hidden">
        <div>
          <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
            <FileBarChart2 className="w-6 h-6 text-indigo-600" />
            Financial Intelligence, Due Payments & Vacate Reports
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Audited Profit & Loss (P&L) Ledger • Remaining Payments Due • Vacate History • Food Expenses
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {/* Period Selector */}
          <div className="flex items-center gap-1 p-1 bg-white border border-slate-200 rounded-xl shadow-xs">
            {['daily', 'weekly', 'monthly', 'yearly'].map(p => (
              <button
                key={p}
                onClick={() => setPeriod(p)}
                className={`px-3 py-1.5 rounded-lg text-xs font-semibold capitalize transition ${
                  period === p
                    ? 'bg-indigo-600 text-white shadow-xs'
                    : 'text-slate-600 hover:text-slate-900'
                }`}
              >
                {p}
              </button>
            ))}
          </div>

          <button
            onClick={handleExportCSV}
            className="px-3.5 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-xs"
          >
            <Download className="w-4 h-4 text-slate-600" />
            Export CSV
          </button>

          <button
            onClick={() => window.print()}
            className="px-3.5 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center gap-1.5 shadow-sm"
          >
            <Printer className="w-4 h-4" />
            Print Report
          </button>
        </div>
      </div>

      {/* Top 4 KPI Metrics */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 mb-1">Gross Incomes ({period})</p>
          <p className="text-2xl font-black text-slate-900">₹{rep.incomeReport?.totalIncome?.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-emerald-600 font-semibold mt-1">Rent + Booking Deposits</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 mb-1">Operating Expenses ({period})</p>
          <p className="text-2xl font-black text-rose-600">₹{rep.expenseReport?.totalExpenses?.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 mt-1">Food + EB + Staff Salaries + Wifi</p>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 mb-1">Net PG Profit Margin</p>
          <p className="text-2xl font-black text-emerald-600">₹{rep.netProfit?.toLocaleString('en-IN')}</p>
          <span className="text-[10px] font-bold text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full border border-emerald-200 inline-block mt-1">
            {rep.profitMargin}% Healthy Margin
          </span>
        </div>

        <div className="bg-white border border-slate-200 rounded-3xl p-5 shadow-xs">
          <p className="text-xs font-semibold text-slate-500 mb-1">Pending Due Rent</p>
          <p className="text-2xl font-black text-rose-600">₹{rep.pendingReport?.totalPendingAmount?.toLocaleString('en-IN')}</p>
          <p className="text-[11px] text-slate-500 font-semibold mt-1">
            {rep.pendingReport?.totalPendingCount} Residents with Dues
          </p>
        </div>
      </div>

      {/* Two Column Grid: Pending Due Payments Tracker & Occupancy/Vacate Stats */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Remaining / Due Rent Tracker */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <AlertTriangle className="w-4 h-4 text-rose-500" />
                Remaining Due Payments Tracker
              </h3>
              <p className="text-xs text-slate-500">Unpaid tenant balances requiring collection</p>
            </div>
            <span className="text-xs font-bold px-2.5 py-1 rounded-full bg-rose-50 text-rose-700 border border-rose-200">
              ₹{rep.pendingReport?.totalPendingAmount?.toLocaleString('en-IN')} Total
            </span>
          </div>

          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                  <th className="py-2.5 px-3">Resident</th>
                  <th className="py-2.5 px-2">Room</th>
                  <th className="py-2.5 px-2">Month</th>
                  <th className="py-2.5 px-3 font-semibold text-right">Amount Due</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-800">
                {(rep.pendingReport?.dueResidents || []).map((d, idx) => (
                  <tr key={d.id || idx} className="hover:bg-slate-50 transition">
                    <td className="py-2.5 px-3 font-bold text-slate-900">{d.residentName}</td>
                    <td className="py-2.5 px-2 text-slate-600">Room {d.roomNumber}</td>
                    <td className="py-2.5 px-2 text-slate-500 font-mono text-[11px]">{d.month}</td>
                    <td className="py-2.5 px-3 text-right font-black text-rose-600 font-mono">
                      ₹{d.amount?.toLocaleString('en-IN')}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* Occupancy & 15-Day Vacate Statistics */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <div>
              <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
                <Users className="w-4 h-4 text-indigo-600" />
                Tenant Occupancy & Vacate Breakdown
              </h3>
              <p className="text-xs text-slate-500">Live census: active occupants vs vacated residents</p>
            </div>
          </div>

          <div className="grid grid-cols-3 gap-3 text-center">
            <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200">
              <p className="text-[10px] font-bold uppercase text-emerald-700">Active Staying</p>
              <p className="text-2xl font-black text-emerald-900 mt-1">{rep.occupancyReport?.active || 40}</p>
              <p className="text-[10px] text-emerald-600 mt-0.5">Occupying beds</p>
            </div>

            <div className="p-4 rounded-2xl bg-amber-50 border border-amber-200">
              <p className="text-[10px] font-bold uppercase text-amber-700">On 15-Day Notice</p>
              <p className="text-2xl font-black text-amber-900 mt-1">{rep.occupancyReport?.onNotice || 1}</p>
              <p className="text-[10px] text-amber-600 mt-0.5">Vacating soon</p>
            </div>

            <div className="p-4 rounded-2xl bg-slate-100 border border-slate-200">
              <p className="text-[10px] font-bold uppercase text-slate-600">Vacated History</p>
              <p className="text-2xl font-black text-slate-800 mt-1">{rep.occupancyReport?.vacated || 2}</p>
              <p className="text-[10px] text-slate-500 mt-0.5">Turned over</p>
            </div>
          </div>

          <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 text-xs text-slate-600 leading-relaxed">
            💡 <strong>Vacate Policy:</strong> Both PG owners and residents can submit a 15-day vacate notice in their respective portals. Bed slots remain occupied during the notice window and automatically turn vacant upon scheduled checkout.
          </div>
        </div>
      </div>

      {/* Two Column Grid: Income vs Expense Breakdown */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Income Ledger */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <TrendingUp className="w-4 h-4 text-emerald-600" />
              Gross Incomes Breakdown
            </h3>
            <span className="text-xs font-black text-emerald-600">
              ₹{rep.incomeReport?.totalIncome?.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="space-y-3">
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Room Monthly Rent</span>
              <span className="font-bold text-slate-900">₹{rep.incomeReport?.roomRentIncome?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3.5 rounded-2xl bg-slate-50 border border-slate-200 flex items-center justify-between text-xs">
              <span className="font-semibold text-slate-700">Security Deposits & Others</span>
              <span className="font-bold text-slate-900">₹{rep.incomeReport?.otherIncome?.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>

        {/* Expense Ledger */}
        <div className="bg-white border border-slate-200 rounded-3xl p-6 shadow-xs space-y-4">
          <div className="flex items-center justify-between pb-3 border-b border-slate-100">
            <h3 className="text-sm font-bold text-slate-900 flex items-center gap-2">
              <Receipt className="w-4 h-4 text-rose-500" />
              Operating Expenses Breakdown
            </h3>
            <span className="text-xs font-black text-rose-600">
              ₹{rep.expenseReport?.totalExpenses?.toLocaleString('en-IN')}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 text-xs">
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">Food & Mess:</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.food?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">Electricity (EB):</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.electricity?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">WiFi Internet:</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.wifi?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">Staff Salaries:</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.salaries?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">Maintenance:</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.maintenance?.toLocaleString('en-IN')}</span>
            </div>
            <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 flex justify-between">
              <span className="text-slate-600">Other Consumables:</span>
              <span className="font-bold text-slate-900">₹{rep.expenseReport?.other?.toLocaleString('en-IN')}</span>
            </div>
          </div>
        </div>
      </div>

      {/* Weekly Food Expense Matrix */}
      <div className="bg-white border border-slate-200 rounded-3xl overflow-hidden shadow-sm">
        <div className="p-4 border-b border-slate-200 bg-slate-50/80 flex items-center justify-between">
          <h3 className="text-xs font-bold uppercase tracking-wider text-slate-700 flex items-center gap-2">
            <Utensils className="w-4 h-4 text-emerald-600" />
            Itemized 7-Day Food Expense Ledger
          </h3>
          <span className="text-xs font-bold text-emerald-600">
            Total Week: ₹{rep.weeklyFoodExpenseTotal?.toLocaleString('en-IN')}
          </span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead>
              <tr className="border-b border-slate-200 text-slate-500 bg-slate-50 text-[10px] uppercase">
                <th className="py-3 px-4 font-semibold">Day</th>
                <th className="py-3 px-4 font-semibold">Breakfast (₹)</th>
                <th className="py-3 px-4 font-semibold">Lunch (₹)</th>
                <th className="py-3 px-4 font-semibold">Dinner (₹)</th>
                <th className="py-3 px-4 font-semibold text-right">Daily Cost (₹)</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100 text-slate-800">
              {rep.weeklyFoodTable?.map((row, idx) => (
                <tr key={idx} className="hover:bg-slate-50 transition">
                  <td className="py-3 px-4 font-bold text-slate-900">{row.day}</td>
                  <td className="py-3 px-4">₹{row.breakfast}</td>
                  <td className="py-3 px-4">₹{row.lunch}</td>
                  <td className="py-3 px-4">₹{row.dinner}</td>
                  <td className="py-3 px-4 font-bold text-emerald-600 text-right">₹{row.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
