import React, { useState, useEffect } from 'react';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import {
  CreditCard,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  Clock,
  Sparkles,
  ShieldCheck,
  RotateCcw,
  Users,
  DollarSign,
  ArrowRight,
  X,
  ExternalLink
} from 'lucide-react';

export default function OwnerRecharge() {
  const { user } = useAuth();
  const [statusData, setStatusData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [residentCount, setResidentCount] = useState(40);
  const [intentData, setIntentData] = useState(null);
  const [isQrModalOpen, setIsQrModalOpen] = useState(false);
  const [paymentIdInput, setPaymentIdInput] = useState('');
  const [verifying, setVerifying] = useState(false);
  const [successMessage, setSuccessMessage] = useState('');

  const fetchStatus = async () => {
    try {
      setLoading(true);
      const res = await api.getOwnerRechargeStatus();
      setStatusData(res);
      setResidentCount(res.totalResidents || 40);
    } catch (err) {
      console.error('Fetch owner recharge error:', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchStatus();
  }, []);

  const pricePerResident = 10;
  const totalAmount = residentCount * pricePerResident;
  const targetUpiId = '9398617497-2@ybl';

  const handleGenerateIntent = async () => {
    try {
      const res = await api.createRechargeIntent({ residentCount });
      setIntentData(res);
      setIsQrModalOpen(true);
    } catch (err) {
      alert('Failed to generate UPI QR code.');
    }
  };

  const handleVerifyPayment = async (customTxnId) => {
    try {
      setVerifying(true);
      setSuccessMessage('');
      const txn = customTxnId || paymentIdInput || `UTR${Date.now().toString().slice(-8)}`;

      const res = await api.verifyAndActivateRecharge({
        residentCount,
        amount: totalAmount,
        paymentId: txn,
        paymentMethod: 'UPI'
      });

      setSuccessMessage(res.message);
      setIsQrModalOpen(false);
      setPaymentIdInput('');
      fetchStatus();
    } catch (err) {
      alert(err.message || 'Payment verification failed.');
    } finally {
      setVerifying(false);
    }
  };

  const currentStatus = statusData?.rechargeStatus || 'ACTIVE';
  const remainingDays = statusData?.remainingDays ?? 30;

  return (
    <div className="space-y-6 animate-fade-in max-w-5xl mx-auto">
      {/* Top Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-xl sm:text-2xl font-bold text-slate-900 flex items-center gap-2">
              <CreditCard className="w-6 h-6 text-purple-600" />
              PG Owner Subscription & UPI Recharge
            </h2>
            <span
              className={`text-[10px] font-bold px-2.5 py-0.5 rounded-full border ${
                currentStatus === 'ACTIVE'
                  ? 'bg-emerald-50 text-emerald-700 border-emerald-200'
                  : currentStatus === 'EXPIRING_SOON'
                  ? 'bg-amber-50 text-amber-700 border-amber-200'
                  : 'bg-rose-50 text-rose-700 border-rose-200'
              }`}
            >
              ● {currentStatus === 'ACTIVE' ? 'Subscription Active' : currentStatus}
            </span>
          </div>
          <p className="text-xs text-slate-500 mt-1">
            Pay-Per-Person pricing model: <strong className="text-indigo-600">Total Residents × ₹10 = Total Recharge</strong>
          </p>
        </div>

        <div className="p-3.5 rounded-2xl bg-white border border-slate-200 shadow-xs text-right">
          <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400 block">Subscription Validity</span>
          <span className="text-xl font-black text-emerald-600">{remainingDays} Days Remaining</span>
          <span className="text-[10px] text-slate-500 block">
            Expires: {statusData?.expiryDate ? new Date(statusData.expiryDate).toLocaleDateString() : 'Dec 10, 2026'}
          </span>
        </div>
      </div>

      {/* Success Notification */}
      {successMessage && (
        <div className="p-4 rounded-2xl bg-emerald-50 border border-emerald-200 text-emerald-800 text-xs font-semibold flex items-center justify-between shadow-xs">
          <div className="flex items-center gap-2">
            <CheckCircle2 className="w-5 h-5 text-emerald-600 shrink-0" />
            <span>{successMessage} (User login access remains 100% active).</span>
          </div>
          <button onClick={() => setSuccessMessage('')} className="text-emerald-700 hover:text-emerald-900">
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Recharge Configuration Workspace */}
      <div className="p-6 sm:p-7 rounded-3xl bg-white border border-slate-200 shadow-sm space-y-6">
        <div>
          <h3 className="text-base font-bold text-slate-900">Configure Monthly Subscription Recharge</h3>
          <p className="text-xs text-slate-500 mt-0.5">
            Select your PG resident count or enter custom occupant numbers to calculate total amount.
          </p>
        </div>

        {/* Resident Count Selector Buttons */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Select Total Residents (Active Occupants):
          </label>
          <div className="grid grid-cols-3 sm:grid-cols-6 gap-2">
            {[10, 20, 30, 40, 50, 100].map(count => (
              <button
                key={count}
                type="button"
                onClick={() => setResidentCount(count)}
                className={`py-3 px-2 rounded-2xl border text-center transition ${
                  residentCount === count
                    ? 'bg-purple-600 text-white border-purple-600 shadow-md shadow-purple-600/20'
                    : 'bg-slate-50 hover:bg-slate-100 text-slate-800 border-slate-200'
                }`}
              >
                <span className="block text-base font-black">{count}</span>
                <span className="text-[10px] block opacity-85">Residents</span>
              </button>
            ))}
          </div>
        </div>

        {/* Automatic Price Calculation Formula Summary */}
        <div className="p-5 rounded-2xl bg-gradient-to-br from-indigo-50/70 via-white to-purple-50/50 border border-indigo-200 space-y-3">
          <div className="flex items-center justify-between text-xs text-slate-500">
            <span>Price Calculation Breakdown:</span>
            <span className="font-mono font-bold text-indigo-700">₹10 / Resident</span>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2 border-t border-indigo-100 text-xs">
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Total Active Residents</span>
              <span className="text-xl font-bold text-slate-900">{residentCount} Residents</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Rate Per Resident</span>
              <span className="text-xl font-bold text-purple-700">₹{pricePerResident} / Month</span>
            </div>
            <div>
              <span className="text-[10px] text-slate-500 font-semibold block">Total Recharge Amount</span>
              <span className="text-2xl font-black text-emerald-600">₹{totalAmount}</span>
            </div>
          </div>

          <div className="p-3 rounded-xl bg-white border border-indigo-100 text-[11px] text-slate-600">
            Formula: <code className="text-indigo-700 font-bold">{residentCount} Residents × ₹10 = ₹{totalAmount}</code>
          </div>
        </div>

        {/* Official UPI ID Banner */}
        <div className="p-4 rounded-2xl bg-slate-50 border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div>
            <span className="text-[10px] font-bold uppercase tracking-wider text-slate-500 block">
              Official Platform Recharge UPI ID
            </span>
            <span className="text-base font-mono font-black text-indigo-700">{targetUpiId}</span>
          </div>
          <button
            onClick={() => {
              navigator.clipboard.writeText(targetUpiId);
              alert(`Copied UPI ID: ${targetUpiId}`);
            }}
            className="px-3.5 py-1.5 rounded-xl bg-white hover:bg-slate-100 text-indigo-700 text-xs font-bold transition border border-slate-200 shadow-2xs self-start sm:self-auto"
          >
            Copy UPI ID
          </button>
        </div>

        {/* Quick Payment Buttons (Google Pay, PhonePe, Paytm, QR) */}
        <div>
          <label className="block text-xs font-bold text-slate-700 mb-2">
            Choose Payment Method to Recharge ₹{totalAmount}:
          </label>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            {/* Google Pay */}
            <a
              href={`gpay://upi/pay?pa=${targetUpiId}&pn=SriLakshmiPG&am=${totalAmount}&cu=INR&tn=PGSubscription${residentCount}Residents`}
              onClick={(e) => {
                if (window.innerWidth >= 1024) {
                  e.preventDefault();
                  handleGenerateIntent();
                }
              }}
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 text-slate-900 flex items-center justify-between transition group shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center font-bold text-xs border border-blue-200">
                  G
                </div>
                <div>
                  <p className="text-xs font-bold">Google Pay</p>
                  <p className="text-[10px] text-slate-500">Pay via GPay UPI</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* PhonePe */}
            <a
              href={`phonepe://upi/pay?pa=${targetUpiId}&pn=SriLakshmiPG&am=${totalAmount}&cu=INR&tn=PGSubscription${residentCount}Residents`}
              onClick={(e) => {
                if (window.innerWidth >= 1024) {
                  e.preventDefault();
                  handleGenerateIntent();
                }
              }}
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 text-slate-900 flex items-center justify-between transition group shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-purple-50 text-purple-700 flex items-center justify-center font-bold text-xs border border-purple-200">
                  P
                </div>
                <div>
                  <p className="text-xs font-bold">PhonePe</p>
                  <p className="text-[10px] text-slate-500">Pay via PhonePe UPI</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Paytm / UPI App */}
            <a
              href={`upi://pay?pa=${targetUpiId}&pn=SriLakshmiPG&am=${totalAmount}&cu=INR&tn=PGSubscription${residentCount}Residents`}
              onClick={(e) => {
                if (window.innerWidth >= 1024) {
                  e.preventDefault();
                  handleGenerateIntent();
                }
              }}
              className="p-3.5 rounded-2xl bg-white hover:bg-slate-50 border border-slate-200 hover:border-indigo-300 text-slate-900 flex items-center justify-between transition group shadow-xs"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-sky-50 text-sky-600 flex items-center justify-center font-bold text-xs border border-sky-200">
                  U
                </div>
                <div>
                  <p className="text-xs font-bold">Paytm / Any UPI</p>
                  <p className="text-[10px] text-slate-500">Universal UPI Intent</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-slate-400 group-hover:translate-x-1 transition-transform" />
            </a>

            {/* Dynamic QR Code Modal Button */}
            <button
              onClick={handleGenerateIntent}
              className="p-3.5 rounded-2xl bg-gradient-to-r from-purple-600 to-indigo-600 hover:from-purple-500 hover:to-indigo-500 text-white flex items-center justify-between transition group shadow-md shadow-purple-600/20"
            >
              <div className="flex items-center gap-2.5">
                <div className="w-8 h-8 rounded-xl bg-white/20 text-white flex items-center justify-center font-bold text-xs">
                  <QrCode className="w-4 h-4" />
                </div>
                <div className="text-left">
                  <p className="text-xs font-bold">Scan UPI QR Code</p>
                  <p className="text-[10px] text-purple-100">Instant Desktop Payment</p>
                </div>
              </div>
              <ArrowRight className="w-4 h-4 text-white group-hover:translate-x-1 transition-transform" />
            </button>
          </div>
        </div>

        {/* Instant UTR Verification Bar */}
        <div className="pt-4 border-t border-slate-100">
          <label className="block text-xs font-bold text-slate-700 mb-1.5">
            Already Completed UPI Payment? Enter UTR / Ref Number to Instantly Activate:
          </label>
          <div className="flex flex-col sm:flex-row items-center gap-2">
            <input
              type="text"
              value={paymentIdInput}
              onChange={(e) => setPaymentIdInput(e.target.value)}
              placeholder="e.g. 12-digit UTR (332156789012) or PhonePe Ref ID"
              className="w-full sm:flex-1 px-3.5 py-2.5 bg-slate-50 border border-slate-200 rounded-xl text-xs font-mono text-slate-900 focus:bg-white focus:outline-none focus:border-indigo-600"
            />
            <button
              onClick={() => handleVerifyPayment()}
              disabled={verifying}
              className="w-full sm:w-auto px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-500 text-white text-xs font-bold transition flex items-center justify-center gap-1.5 shadow-md shadow-indigo-600/20"
            >
              {verifying ? 'Activating...' : 'Verify & Extend Validity (+30d)'}
            </button>
          </div>
        </div>
      </div>

      {/* QR Code Modal in Clean White */}
      {isQrModalOpen && intentData && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-slate-900/50 backdrop-blur-xs animate-fade-in">
          <div className="bg-white border border-slate-200 rounded-3xl p-6 sm:p-7 w-full max-w-sm space-y-4 text-center shadow-2xl relative">
            <button
              onClick={() => setIsQrModalOpen(false)}
              className="absolute top-4 right-4 p-1.5 rounded-xl bg-slate-100 text-slate-500 hover:text-slate-900"
            >
              <X className="w-4 h-4" />
            </button>

            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-purple-700 block">
                UPI QR Code Checkout
              </span>
              <h3 className="text-base font-bold text-slate-900 mt-0.5">Scan to Pay via Any UPI App</h3>
              <p className="text-xs text-slate-500 mt-1">
                Open GPay, PhonePe, or Paytm and scan the QR below.
              </p>
            </div>

            {/* Generated QR Image with high contrast */}
            <div className="p-3 bg-white rounded-2xl border border-slate-200 inline-block shadow-xs">
              <img
                src={intentData.qrCodeUrl}
                alt="UPI QR Code"
                className="w-56 h-56 mx-auto rounded-xl object-contain"
              />
            </div>

            <div className="space-y-1 text-xs">
              <p className="font-bold text-slate-900">Amount: <span className="text-emerald-600 text-sm">₹{totalAmount}</span></p>
              <p className="text-slate-500 text-[11px]">UPI ID: <span className="font-mono font-bold text-indigo-700">{targetUpiId}</span></p>
            </div>

            <div className="pt-2">
              <button
                onClick={() => handleVerifyPayment(`UTR${Date.now().toString().slice(-8)}`)}
                className="w-full py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition shadow-md shadow-emerald-600/20"
              >
                I Have Completed Payment
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
