import React, { useState, useRef, useCallback } from 'react';
import axios from 'axios';
import { useNavigate } from 'react-router-dom';
import { BASE_URL } from './baseurl';
// Add these imports at the top
import { CardElement, useStripe, useElements } from '@stripe/react-stripe-js';
import {
  Upload as UploadIcon, FileText, CheckCircle, Download,
  X, LogOut, CreditCard, Sparkles, CloudUpload
} from 'lucide-react';

const PRICE_PER_RECORD = 1;

export default function Upload() {
  const navigate = useNavigate();
  const fileInputRef = useRef(null);
  const stripe = useStripe();
const elements = useElements();


  const [file, setFile] = useState(null);
  const [dragOver, setDragOver] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [error, setError] = useState('');

  const [enrichModal, setEnrichModal] = useState(false);
  const [payModal, setPayModal] = useState(false);
  const [successModal, setSuccessModal] = useState(false);

  const [enrichData, setEnrichData] = useState(null);
  const [downloadUrl, setDownloadUrl] = useState('');

  const [cardNum, setCardNum] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvv, setCvv] = useState('');
  const [cardName, setCardName] = useState('');
  const [paying, setPaying] = useState(false);
  const [payError, setPayError] = useState('');

  const pickFile = (f) => {
    if (!f) return;
    setFile(f);
    setError('');
  };

  const onDrop = useCallback((e) => {
    e.preventDefault();
    setDragOver(false);
    const f = e.dataTransfer.files[0];
    if (f) pickFile(f);
  }, []);

  const handleUpload = async () => {
    if (!file) return;
    setError('');
    setUploading(true);
    try {
      const token = localStorage.getItem('token');
      const form = new FormData();
      form.append('file', file);
      const res = await axios.post(`${BASE_URL}/upload`, form, {
        headers: { 
          Authorization: `Bearer ${token}`,
          'Content-Type': 'multipart/form-data'
        },
      });
      setEnrichData(res.data);
      setDownloadUrl(res.data.downloadUrl);
      setEnrichModal(true);
    } catch (e) {
      setError(e?.response?.data?.error || 'Error uploading file. Please try again.');
    } finally {
      setUploading(false);
    }
  };
  


  const handlePay = async () => {
    if (!stripe || !elements) return;
  
    if (!enrichData?.clientSecret) {
      setPayError('No enriched records to pay for.');
      return;
    }
  
    setPayError('');
    setPaying(true);
  
    try {
      const token = localStorage.getItem('token'); // ✅ get token
  
      const result = await stripe.confirmCardPayment(enrichData.clientSecret, {
        payment_method: { card: elements.getElement(CardElement) },
      });
  
      if (result.error) {
        setPayError(result.error.message);
        return;
      }
  
      // ✅ Notify backend that payment succeeded — send token in header
      await axios.post(
        `${BASE_URL}/pay`,
        { downloadUrl, paymentIntentId: result.paymentIntent.id },
        { headers: { Authorization: `Bearer ${token}` } }
      );
  
      setPayModal(false);
      setSuccessModal(true);
  
    } catch (e) {
      setPayError(e?.response?.data?.error || 'Payment failed. Please try again.');
    } finally {
      setPaying(false);
    }
  };

  


  const reset = () => {
    setFile(null); setEnrichData(null); setDownloadUrl('');
    setSuccessModal(false); setEnrichModal(false); setPayModal(false);
    setError(''); setPayError('');
    // card state removed — Stripe manages it
  };

  const logout = () => { localStorage.removeItem('token'); navigate('/'); };

  const cost = enrichData ? enrichData.enrichedRecords * PRICE_PER_RECORD : 0;
  const enrichPct = enrichData
    ? Math.round((enrichData.enrichedRecords / enrichData.totalRecords) * 100)
    : 0;

  return (
    <div className="min-h-screen bg-gray-50">

      {/* ── Navbar ── */}
      <nav className="bg-white border-b border-gray-200 px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src="./logo.jpg"
            alt="Logo"
            className="w-9 h-9 rounded-full object-cover ring-2 ring-blue-500"
            onError={e => e.target.style.display = 'none'}
          />
          <span className="text-lg font-bold text-gray-800">Melisa</span>
          <span className="text-xs font-medium text-blue-600 bg-blue-50 border border-blue-100 px-2.5 py-0.5 rounded-full">
            Enrichment Engine
          </span>
        </div>
        <button
          onClick={logout}
          className="flex items-center gap-2 text-sm text-gray-500 hover:text-gray-800 border border-gray-200 hover:border-gray-300 px-3 py-2 rounded-lg transition-colors"
        >
          <LogOut className="w-4 h-4" />
          Sign out
        </button>
      </nav>

      {/* ── Main ── */}
      <main className="max-w-2xl mx-auto px-4 py-12">

        {/* Hero */}
        <div className="text-center mb-10">
          <div className="inline-flex items-center gap-2 text-xs font-medium text-blue-600 bg-blue-50 border border-blue-100 px-3 py-1.5 rounded-full mb-4">
            <Sparkles className="w-3.5 h-3.5" />
            AI-Powered Data Enrichment
          </div>
          <h1 className="text-4xl font-extrabold text-gray-900 tracking-tight mb-3">
            Enrich your data <span className="text-blue-600">in seconds</span>
          </h1>
          <p className="text-gray-500 text-base max-w-md mx-auto leading-relaxed">
            Upload a CSV or Excel file. Melisa finds matching records and enriches them.
            Pay only <span className="font-semibold text-gray-700">$1 per enriched record</span>.
          </p>
        </div>

        {/* Drop Zone */}
        <div
          onDrop={onDrop}
          onDragOver={e => { e.preventDefault(); setDragOver(true); }}
          onDragLeave={() => setDragOver(false)}
          onClick={() => !file && fileInputRef.current?.click()}
          className={`relative border-2 border-dashed rounded-2xl p-10 text-center transition-all duration-200
            ${dragOver ? 'border-blue-400 bg-blue-50 scale-[1.01]' : ''}
            ${file ? 'border-green-300 bg-green-50 cursor-default' : ''}
            ${!file && !dragOver ? 'border-gray-300 bg-white hover:border-blue-300 hover:bg-blue-50/40 cursor-pointer' : ''}
          `}
        >
          <input
            ref={fileInputRef}
            type="file"
            accept=".csv,.xlsx,.xls"
            className="hidden"
            onChange={e => pickFile(e.target.files[0])}
          />

          {file ? (
            <>
              <div className="w-14 h-14 rounded-full bg-green-100 flex items-center justify-center mx-auto mb-4">
                <FileText className="w-7 h-7 text-green-600" />
              </div>
              <div className="inline-flex items-center gap-2 bg-green-100 text-green-700 text-sm font-medium px-4 py-2 rounded-full mb-2">
                <FileText className="w-4 h-4" />
                {file.name}
              </div>
              <p className="text-gray-400 text-sm mb-6">{(file.size / 1024).toFixed(1)} KB · Ready to analyze</p>
              <div className="flex gap-3 justify-center">
                <button
                  onClick={e => { e.stopPropagation(); handleUpload(); }}
                  disabled={uploading}
                  className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors shadow-sm"
                >
                  {uploading ? (
                    <>
                      <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                      </svg>
                      Analyzing...
                    </>
                  ) : (
                    <><Sparkles className="w-4 h-4" /> Analyze & Enrich</>
                  )}
                </button>
                <button
                  onClick={e => { e.stopPropagation(); setFile(null); setError(''); }}
                  className="text-sm text-gray-500 hover:text-gray-700 border border-gray-200 hover:border-gray-300 px-4 py-3 rounded-xl transition-colors"
                >
                  Remove
                </button>
              </div>
              {uploading && (
                <div className="mt-5">
                  <div className="w-full max-w-xs mx-auto h-1.5 bg-gray-200 rounded-full overflow-hidden">
                    <div className="h-full bg-blue-500 rounded-full animate-pulse w-2/3" />
                  </div>
                  <p className="text-xs text-gray-400 mt-2">Scanning records with Melisa AI...</p>
                </div>
              )}
            </>
          ) : (
            <>
              <div className="w-14 h-14 rounded-full bg-blue-50 flex items-center justify-center mx-auto mb-4">
                <CloudUpload className="w-7 h-7 text-blue-500" />
              </div>
              <p className="text-gray-800 font-semibold text-lg mb-1">Drop your file here</p>
              <p className="text-gray-400 text-sm mb-6">CSV · XLSX · XLS &nbsp;·&nbsp; Up to 50MB</p>
              <button
                onClick={e => { e.stopPropagation(); fileInputRef.current?.click(); }}
                className="inline-flex items-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold px-6 py-3 rounded-xl transition-colors shadow-sm"
              >
                <UploadIcon className="w-4 h-4" />
                Browse Files
              </button>
            </>
          )}

          {error && (
            <div className="mt-5 text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
              {error}
            </div>
          )}
        </div>

        {/* Steps */}
        <div className="flex items-center justify-center gap-6 mt-8">
          {[
            { color: 'bg-blue-500', label: 'Upload file' },
            { color: 'bg-pink-500', label: 'Review & pay' },
            { color: 'bg-teal-400', label: 'Download enriched' },
          ].map((s, i) => (
            <div key={i} className="flex items-center gap-2 text-xs text-gray-400">
              <span className={`w-2 h-2 rounded-full ${s.color}`} />
              {s.label}
            </div>
          ))}
        </div>

        {/* Info Cards */}
        <div className="grid grid-cols-3 gap-4 mt-8">
          {[
            { num: '$1', label: 'Per enriched record' },
            { num: '99%', label: 'Match accuracy' },
            { num: '<30s', label: 'Average analysis' },
          ].map(c => (
            <div key={c.label} className="bg-white border border-gray-200 rounded-xl p-5 text-center shadow-sm">
              <div className="text-2xl font-extrabold text-blue-600 mb-1">{c.num}</div>
              <div className="text-xs text-gray-400 font-medium">{c.label}</div>
            </div>
          ))}
        </div>
      </main>

      {/* ── Enrichment Modal ── */}
      {enrichModal && enrichData && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
            <div className="flex items-start justify-between p-6 pb-0">
              <div>
                <p className="text-xs font-semibold text-blue-500 uppercase tracking-widest mb-1">Analysis Complete</p>
                <h2 className="text-xl font-extrabold text-gray-900">Enrichment Report</h2>
              </div>
              <button
                onClick={() => setEnrichModal(false)}
                className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <div className="p-6 space-y-4">
              {/* Stats */}
              <div className="grid grid-cols-2 gap-3">
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div className="text-3xl font-extrabold text-blue-600 leading-none mb-1">
                    {enrichData.totalRecords}
                  </div>
                  <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">Total Records</div>
                </div>
                <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                  <div className="text-3xl font-extrabold text-teal-500 leading-none mb-1">
                    {enrichData.enrichedRecords}
                  </div>
                  <div className="text-xs text-gray-400 font-medium uppercase tracking-wider">Enriched Found</div>
                </div>
              </div>

              {/* Match rate bar */}
              <div className="bg-gray-50 border border-gray-200 rounded-xl p-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-sm font-semibold text-gray-700">Match Rate</span>
                  <span className="text-sm font-bold text-blue-600">{enrichPct}%</span>
                </div>
                <div className="w-full h-2 bg-gray-200 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-gradient-to-r from-blue-500 to-teal-400 rounded-full transition-all duration-700"
                    style={{ width: `${enrichPct}%` }}
                  />
                </div>
                <p className="text-xs text-gray-400 mt-2">
                  Melisa matched {enrichData.enrichedRecords} of {enrichData.totalRecords} records. You only pay for matches.
                </p>
              </div>

              {/* Cost */}
              <div className="flex items-center justify-between bg-blue-50 border border-blue-100 rounded-xl p-4">
                <div>
                  <p className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-0.5">Total Cost</p>
                  <p className="text-sm text-gray-500">{enrichData.enrichedRecords} records × ${PRICE_PER_RECORD}.00</p>
                </div>
                <div className="text-4xl font-extrabold text-blue-600">${cost.toFixed(2)}</div>
              </div>

              {/* Actions */}
              <div className="flex gap-3 pt-1">
                <button
                  onClick={() => setEnrichModal(false)}
                  className="px-4 py-2.5 text-sm text-gray-500 border border-gray-200 rounded-xl hover:border-gray-300 hover:text-gray-700 transition-colors"
                >
                  Cancel
                </button>
                <button
                  onClick={() => { setEnrichModal(false); setPayModal(true); }}
                  className="flex-1 flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 text-white text-sm font-semibold py-2.5 rounded-xl transition-colors shadow-sm"
                >
                  <CreditCard className="w-4 h-4" />
                  Pay ${cost.toFixed(2)} & Download
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* ── Payment Modal ── */}
      {payModal && (
  <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
    <div className="bg-white rounded-2xl shadow-2xl w-full max-w-md">
      <div className="flex items-start justify-between p-6 pb-0">
        <div>
          <p className="text-xs font-semibold text-blue-500 uppercase tracking-widest mb-1">Secure Checkout</p>
          <h2 className="text-xl font-extrabold text-gray-900">Payment Details</h2>
        </div>
        <button
          onClick={() => { setPayModal(false); setEnrichModal(true); setPayError(''); }}
          className="p-1.5 rounded-lg text-gray-400 hover:text-gray-700 hover:bg-gray-100 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
      </div>

      <div className="p-6 space-y-4">
        {/* Summary */}
        <div className="flex items-center justify-between bg-gray-50 border border-gray-200 rounded-xl px-4 py-3">
          <span className="text-sm text-gray-500">{enrichData?.enrichedRecords} enriched records</span>
          <span className="text-sm font-bold text-teal-600">${cost.toFixed(2)} USD</span>
        </div>

        {/* Stripe Card Element */}
        <div>
          <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
            Card Details
          </label>
          <div className="bg-gray-50 border border-gray-200 rounded-xl px-4 py-3.5 focus-within:ring-2 focus-within:ring-blue-500 focus-within:border-transparent transition">
            <CardElement
              options={{
                style: {
                  base: {
                    fontSize: '14px',
                    color: '#1f2937',
                    fontFamily: 'ui-sans-serif, system-ui, sans-serif',
                    '::placeholder': { color: '#9ca3af' },
                  },
                  invalid: { color: '#dc2626' },
                },
                hidePostalCode: true,
              }}
            />
          </div>
        </div>

        {payError && (
          <div className="text-sm text-red-600 bg-red-50 border border-red-200 rounded-lg px-4 py-3">
            {payError}
          </div>
        )}

        <button
          onClick={handlePay}
          disabled={paying || !stripe}
          className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-semibold py-3.5 rounded-xl transition-colors shadow-sm"
        >
          {paying ? (
            <>
              <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
              </svg>
              Processing...
            </>
          ) : (
            <><CreditCard className="w-4 h-4" /> Pay ${cost.toFixed(2)}</>
          )}
        </button>
        <p className="text-center text-xs text-gray-400">🔒 Powered by Stripe · Your card is never stored</p>
      </div>
    </div>
  </div>
)}

      {/* ── Success Modal ── */}
      {successModal && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-sm z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-2xl shadow-2xl w-full max-w-sm p-8 text-center">
            <div className="w-16 h-16 rounded-full bg-teal-50 border border-teal-200 flex items-center justify-center mx-auto mb-5">
              <CheckCircle className="w-8 h-8 text-teal-500" />
            </div>
            <h2 className="text-2xl font-extrabold text-gray-900 mb-2">Payment Successful!</h2>
            <p className="text-sm text-gray-500 leading-relaxed mb-8">
              Your enriched file is ready.<br />
              <span className="font-semibold text-gray-700">{enrichData?.enrichedRecords} records</span> have been enriched and are waiting for you.
            </p>
            <button
              onClick={() => downloadUrl && window.open(downloadUrl, '_blank')}
              className="w-full flex items-center justify-center gap-2 bg-teal-500 hover:bg-teal-600 text-white text-sm font-bold py-3.5 rounded-xl transition-colors shadow-sm mb-3"
            >
              <Download className="w-4 h-4" />
              Download Enriched File
            </button>
            <button
              onClick={reset}
              className="w-full text-sm text-gray-400 hover:text-gray-600 py-2 transition-colors"
            >
              Upload another file →
            </button>
          </div>
        </div>
      )}
    </div>
  );
}