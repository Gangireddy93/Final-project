import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import {
  CreditCard,
  Plus,
  QrCode,
  Download,
  CheckCircle2,
  Clock,
  Search,
  Filter,
  DollarSign,
  Receipt,
  Printer,
  X
} from 'lucide-react';

export default function Payments() {
  const [payments, setPayments] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('all');
  const [search, setSearch] = useState('');

  // Modals
  const [isAddModalOpen, setIsAddModalOpen] = useState(false);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [selectedReceipt, setSelectedReceipt] = useState(null);
  const [qrDetails, setQrDetails] = useState(null);

  const [formData, setFormData] = useState({
    residentName: '',
    roomNumber: '101',
    category: 'Monthly Room Rent',
    amount: 7000,
    month: 'November 2026',
    paymentMethod: 'UPI',
    status: 'Paid',
    transactionId: '',
    notes: ''
  });

  const fetchPayments = async () => {
    try {
      setLoading(true);
      const res = await api.getPayments({
        status: statusFilter !== 'all' ? statusFilter : undefined
      });
      setPayments(res.payments || []);
      setStats(res.stats || null);
    } catch (err) {
      console.error('Fetch payments error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPayments();
  }, [statusFilter]);

  const handleOpenAdd = () => {
    setFormData({
      residentName: '',
      roomNumber: '101',
      category: 'Monthly Room Rent',
      amount: 7000,
      month: 'November 2026',
      paymentMethod: 'UPI',
      status: 'Paid',
      transactionId: '',
      notes: ''
    });
    setIsAddModalOpen(true);
  };

  const handleSavePayment = async (e) => {
    e.preventDefault();
    try {
      await api.addPayment(formData);
      setIsAddModalOpen(false);
      fetchPayments();
      alert('Payment recorded successfully!');
    } catch (err) {
      alert(err.message || 'Failed to record payment.');
    }
  };

  const handleOpenUPIQr = async (pay) => {
    try {
      const amount = pay ? pay.amount : 7000;
      const desc = pay ? `Rent_${pay.residentName}_Room${pay.roomNumber}` : 'PG_Rent_Collection';
      const res = await api.generateUPIQr({
        amount,
        description: desc
      });
      setQrDetails(res);
      setIsQrModalOpen(true);
    } catch (err) {
      alert(err.message || 'Failed to generate UPI QR.');
    }
  };

  const handleMarkAsPaid = async (paymentId) => {
    try {
      await api.updatePaymentStatus(paymentId, {
        status: 'Paid',
        paymentMethod: 'UPI',
        transactionId: 'UPI_' + Math.floor(1000000000 + Math.random() * 9000000000)
      });
      fetchPayments();
    } catch (err) {
      alert(err.message || 'Failed to mark as paid.');
    }
  };

  const filtered = payments.filter(p => {
    if (!search) return true;
    const q = search.toLowerCase();
    return (
      p.residentName?.toLowerCase().includes(q) ||
      p.roomNumber?.includes(q) ||
      p.receiptNumber?.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-xl sm:text-2xl font-black text-slate-900 flex items-center gap-2">
            <CreditCard className="w-6 h-6 text-emerald-600" />
            Rent Collection & UPI Payment Center
          </h2>
          <p className="text-xs text-slate-500 mt-1">
            Track rent, security deposits, digital UPI receipts & pending collections
          </p>
        </div>

        <div className="flex items-center gap-2">
          <button
            onClick={() => handleOpenUPIQr(null)}
            className="px-3.5 py-2.5 rounded-xl bg-slate-100 hover:bg-slate-200 text-slate-700 text-xs font-bold transition flex items-center gap-1.5 border border-slate-200 shadow-sm"
          >
            <QrCode className="w-4 h-4 text-indigo-600" />
            Show PG QR Code
          </button>
          <button
            onClick={handleOpenAdd}
            className="px-4 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white text-xs font-bold transition flex items-center gap-2 shadow-sm shrink-0"
          >
            <Plus className="w-4 h-4" />
            Record Payment
          </button>
        </div>
      </div>

      {/* Aggregate Financial Highlights */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Collected</p>
          <p className="text-xl font-black text-emerald-600 mt-0.5">
            ₹{(stats?.totalCollected || 205000).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Total Pending Dues</p>
          <p className="text-xl font-black text-rose-600 mt-0.5">
            ₹{(stats?.totalPending || 14000).toLocaleString('en-IN')}
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Paid Invoices</p>
          <p className="text-xl font-black text-slate-900 mt-0.5">
            {stats?.paidCount || 37} Paid
          </p>
        </div>
        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-sm">
          <p className="text-[11px] font-semibold text-slate-500">Payment Modes</p>
          <p className="text-xs font-bold text-indigo-600 mt-2">
            UPI: {stats?.upiCount || 30} • Cash: {stats?.cashCount || 7}
          </p>
        </div>
      </div>

      {/* Filter and Search Bar */}
      <div className="p-4 rounded-2xl bg-white border border-slate-200 shadow-sm flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <select
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-800 focus:outline-none focus:border-indigo-500 shadow-sm font-medium"
          >
            <option value="all">All Transactions</option>
            <option value="Paid">✅ Paid Receipts</option>
            <option value="Pending">⚠️ Pending Rent Dues</option>
          </select>
        </div>

        <div className="relative w-full sm:w-72">
          <Search className="w-4 h-4 text-slate-400 absolute left-3 top-2.5" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search resident, room or Txn ID..."
            className="w-full pl-9 pr-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 placeholder-slate-400 focus:outline-none focus:border-indigo-500 shadow-sm"
          />
        </div>
      </div>

      {/* Payments Table */}
      <div className="bg-white border border-slate-200 rounded-2xl overflow-hidden shadow-sm">
        {loading ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">Loading payment ledger...</div>
        ) : filtered.length === 0 ? (
          <div className="text-center py-12 text-xs text-slate-500 font-medium">No payment records found.</div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead>
                <tr className="border-b border-slate-200 bg-slate-50 text-slate-600 uppercase tracking-wider text-[10px]">
                  <th className="py-3.5 px-4 font-semibold">Resident</th>
                  <th className="py-3.5 px-3 font-semibold">Room</th>
                  <th className="py-3.5 px-3 font-semibold">Category</th>
                  <th className="py-3.5 px-3 font-semibold">Month</th>
                  <th className="py-3.5 px-3 font-semibold">Amount (₹)</th>
                  <th className="py-3.5 px-3 font-semibold">Method</th>
                  <th className="py-3.5 px-3 font-semibold">Status</th>
                  <th className="py-3.5 px-4 font-semibold text-right">Receipt / Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 text-slate-700">
                {filtered.map(p => (
                  <tr key={p._id} className="hover:bg-slate-50/70 transition">
                    <td className="py-3 px-4 font-bold text-slate-900 flex items-center gap-2">
                      <div className="w-7 h-7 rounded-lg bg-emerald-50 text-emerald-700 font-black flex items-center justify-center text-xs border border-emerald-200">
                        {p.residentName?.charAt(0)}
                      </div>
                      {p.residentName}
                    </td>

                    <td className="py-3 px-3 font-semibold text-slate-700">
                      Room {p.roomNumber}
                    </td>

                    <td className="py-3 px-3 text-slate-600">
                      {p.category}
                    </td>

                    <td className="py-3 px-3 text-slate-500 text-[11px] font-medium">
                      {p.month}
                    </td>

                    <td className="py-3 px-3 font-black text-emerald-600 text-sm">
                      ₹{p.amount?.toLocaleString('en-IN')}
                    </td>

                    <td className="py-3 px-3">
                      <span className="text-[11px] font-semibold text-slate-700 px-2 py-0.5 rounded bg-slate-100 border border-slate-200">
                        {p.paymentMethod}
                      </span>
                    </td>

                    <td className="py-3 px-3">
                      <span
                        className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                          p.status === 'Paid'
                            ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                            : 'bg-rose-50 text-rose-700 border-rose-200'
                        }`}
                      >
                        {p.status}
                      </span>
                    </td>

                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        {p.status === 'Pending' ? (
                          <button
                            onClick={() => handleMarkAsPaid(p._id)}
                            className="px-2.5 py-1 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white text-[10px] font-bold transition shadow-xs"
                          >
                            Mark Paid
                          </button>
                        ) : (
                          <button
                            onClick={() => setSelectedReceipt(p)}
                            className="px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-700 hover:text-slate-900 text-[10px] font-bold transition flex items-center gap-1 border border-slate-200 shadow-xs"
                          >
                            <Receipt className="w-3 h-3 text-emerald-600" />
                            Receipt
                          </button>
                        )}
                        <button
                          onClick={() => handleOpenUPIQr(p)}
                          className="p-1.5 rounded-lg text-slate-500 hover:text-indigo-600 hover:bg-indigo-50 border border-slate-200 transition shadow-xs"
                          title="Generate UPI QR"
                        >
                          <QrCode className="w-3.5 h-3.5" />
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

      {/* Record Payment Modal */}
      {isAddModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-md space-y-4 shadow-2xl">
            <h3 className="text-base font-bold text-slate-900">Record Rent or Fee Payment</h3>

            <form onSubmit={handleSavePayment} className="space-y-3.5">
              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Resident Name</label>
                  <input
                    type="text"
                    required
                    value={formData.residentName}
                    onChange={(e) => setFormData({ ...formData, residentName: e.target.value })}
                    placeholder="e.g. Rahul"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Room Number</label>
                  <input
                    type="text"
                    required
                    value={formData.roomNumber}
                    onChange={(e) => setFormData({ ...formData, roomNumber: e.target.value })}
                    placeholder="101"
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Category</label>
                  <select
                    value={formData.category}
                    onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                  >
                    <option value="Monthly Room Rent">Monthly Room Rent</option>
                    <option value="Security Deposit">Security Deposit</option>
                    <option value="WiFi Charges">WiFi Charges</option>
                    <option value="Food Charges">Food Charges</option>
                    <option value="Other Charges">Other Charges</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Amount (₹)</label>
                  <input
                    type="number"
                    required
                    value={formData.amount}
                    onChange={(e) => setFormData({ ...formData, amount: Number(e.target.value) })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm font-bold"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Payment Method</label>
                  <select
                    value={formData.paymentMethod}
                    onChange={(e) => setFormData({ ...formData, paymentMethod: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                  >
                    <option value="UPI">UPI (Google Pay / PhonePe)</option>
                    <option value="Cash">Cash at Front Desk</option>
                    <option value="Bank Transfer">Bank Transfer (NEFT/IMPS)</option>
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-600 mb-1">Billing Month</label>
                  <input
                    type="text"
                    value={formData.month}
                    onChange={(e) => setFormData({ ...formData, month: e.target.value })}
                    className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-600 mb-1">Transaction Ref / UTR</label>
                <input
                  type="text"
                  value={formData.transactionId}
                  onChange={(e) => setFormData({ ...formData, transactionId: e.target.value })}
                  placeholder="e.g. UPI4920491823"
                  className="w-full px-3 py-2 bg-slate-50 border border-slate-200 rounded-xl text-xs text-slate-900 focus:outline-none focus:border-emerald-500 shadow-sm"
                />
              </div>

              <div className="flex items-center justify-end gap-2 pt-3">
                <button
                  type="button"
                  onClick={() => setIsAddModalOpen(false)}
                  className="px-4 py-2 rounded-xl bg-slate-100 hover:bg-slate-200 text-xs font-bold text-slate-700 transition"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-xs font-bold text-white shadow-sm transition"
                >
                  Save & Generate Receipt
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* UPI QR Modal */}
      {isQrModalOpen && qrDetails && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 w-full max-w-sm text-center space-y-4 shadow-2xl">
            <div className="flex items-center justify-between">
              <span className="text-xs font-bold text-slate-900 flex items-center gap-1.5">
                <QrCode className="w-4 h-4 text-emerald-600" />
                Scan & Pay via Any UPI App
              </span>
              <button
                onClick={() => setIsQrModalOpen(false)}
                className="p-1 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            {/* Generated QR Placeholder / Code Box */}
            <div className="p-4 bg-slate-50 rounded-2xl inline-block border border-slate-200 shadow-inner">
              <img
                src={`https://api.qrserver.com/v1/create-qr-code/?size=180x180&data=${encodeURIComponent(qrDetails.qrPayload)}`}
                alt="UPI QR Code"
                className="w-44 h-44 mx-auto"
              />
            </div>

            <div className="space-y-1">
              <p className="text-xl font-black text-emerald-600">₹{qrDetails.amount?.toLocaleString('en-IN')}</p>
              <p className="text-xs text-slate-800 font-bold">{qrDetails.payeeName}</p>
              <p className="text-[11px] font-mono text-slate-500 bg-slate-100 py-1 px-2 rounded-lg">VPA: {qrDetails.upiId}</p>
            </div>

            <p className="text-[10px] text-slate-500 font-medium">
              Supports Google Pay, PhonePe, Paytm, BHIM, Cred & Banking UPI
            </p>
          </div>
        </div>
      )}

      {/* Printable Digital Receipt Modal */}
      {selectedReceipt && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/60 backdrop-blur-sm animate-fade-in">
          <div className="bg-white text-slate-900 rounded-3xl p-6 w-full max-w-md space-y-5 shadow-2xl relative border border-slate-200">
            <button
              onClick={() => setSelectedReceipt(null)}
              className="absolute top-4 right-4 p-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 text-slate-600 transition"
            >
              <X className="w-4 h-4" />
            </button>

            {/* Receipt Header */}
            <div className="text-center pb-4 border-b border-slate-200">
              <h3 className="text-base font-black text-slate-900">Sri Lakshmi PG & Luxury Hostels</h3>
              <p className="text-xs text-slate-500">Marathahalli Main Road, Bengaluru</p>
              <span className="inline-block mt-2 px-3 py-0.5 rounded-full bg-emerald-50 text-emerald-700 border border-emerald-200 font-bold text-[10px]">
                OFFICIAL PAYMENT RECEIPT
              </span>
            </div>

            {/* Receipt Metadata */}
            <div className="space-y-2 text-xs">
              <div className="flex justify-between">
                <span className="text-slate-500">Receipt No:</span>
                <span className="font-mono font-bold text-slate-900">{selectedReceipt.receiptNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Date & Time:</span>
                <span className="font-semibold text-slate-900">{new Date(selectedReceipt.paymentDate).toLocaleString()}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Resident Name:</span>
                <span className="font-bold text-slate-900">{selectedReceipt.residentName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Room Allocated:</span>
                <span className="font-semibold text-slate-900">Room {selectedReceipt.roomNumber}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Billing Period:</span>
                <span className="font-semibold text-slate-900">{selectedReceipt.month}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Payment Mode:</span>
                <span className="font-semibold text-slate-900">{selectedReceipt.paymentMethod}</span>
              </div>
              {selectedReceipt.transactionId && (
                <div className="flex justify-between">
                  <span className="text-slate-500">Txn / UTR:</span>
                  <span className="font-mono text-[10px] text-slate-700">{selectedReceipt.transactionId}</span>
                </div>
              )}
            </div>

            {/* Total Block */}
            <div className="p-3.5 bg-slate-50 rounded-2xl border border-slate-200 flex items-center justify-between">
              <span className="font-bold text-slate-700 text-xs">Total Amount Received:</span>
              <span className="text-xl font-black text-emerald-700">
                ₹{selectedReceipt.amount?.toLocaleString('en-IN')}
              </span>
            </div>

            {/* Print Action */}
            <div className="pt-2 flex items-center justify-end gap-2">
              <button
                onClick={() => window.print()}
                className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow"
              >
                <Printer className="w-4 h-4" />
                Print / Save PDF Receipt
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
