import React, { useState } from 'react';
import { Mail, Lock, ArrowLeft, AlertCircle, CheckCircle, Eye, EyeOff, KeyRound } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { BASE_URL } from './baseurl';

export default function ResetPassword({ onSwitchToLogin }) {
  const [email, setEmail] = useState('');
  const [newPassword, setNewPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [loading, setLoading] = useState(false);
  const [showNew, setShowNew] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const validateEmail = (email) => /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email);
  const validatePassword = (password) => password.length >= 6;

  const passwordStrength = () => {
    if (!newPassword) return null;
    if (newPassword.length < 6) return { label: 'Too short', color: 'bg-red-400', width: 'w-1/4' };
    if (newPassword.length < 8) return { label: 'Weak', color: 'bg-orange-400', width: 'w-2/4' };
    if (!/[A-Z]/.test(newPassword) || !/[0-9]/.test(newPassword)) return { label: 'Fair', color: 'bg-yellow-400', width: 'w-3/4' };
    return { label: 'Strong', color: 'bg-green-400', width: 'w-full' };
  };

  const strength = passwordStrength();

  const handleReset = async (e) => {
    e.preventDefault();
    try {
      setError('');
      setSuccess('');

      if (!email || !newPassword || !confirmPassword) { setError('Please fill in all fields'); return; }
      if (!validateEmail(email)) { setError('Please enter a valid email address'); return; }
      if (!validatePassword(newPassword)) { setError('Password must be at least 6 characters long'); return; }
      if (newPassword !== confirmPassword) { setError('Passwords do not match'); return; }

      setLoading(true);
      await axios.post(`${BASE_URL}/userresetPassword`, { email, password: newPassword });
      setSuccess('Password reset successfully! Redirecting to login...');
      setEmail(''); setNewPassword(''); setConfirmPassword('');
      setLoading(false);
      setTimeout(() => { window.location.href = '/'; }, 1500);
    } catch (e) {
      setLoading(false);
      setError(e?.response?.data?.error || 'Error occurred while resetting the password');
    }
  };

  return (
    <div className="min-h-screen bg-gray-50 flex">

      {/* ── Left panel ── */}
      <div className="hidden lg:flex flex-col justify-between w-[420px] bg-blue-600 p-10 flex-shrink-0">
      <div className="flex items-center gap-3">
  <div className="w-9 h-9 rounded-full ring-2 ring-white/30 overflow-hidden bg-white flex items-center justify-center flex-shrink-0">
    <img
      src="./logonew.jpeg"
      alt="Logo"
      className="w-full h-full object-contain"
      onError={e => e.target.style.display = 'none'}
    />
  </div>
  <span className="text-white font-bold text-lg">Data Enrichment</span>
</div>
        <div>
          <div className="w-12 h-12 bg-white/10 rounded-2xl flex items-center justify-center mb-6">
            <KeyRound className="w-6 h-6 text-white" />
          </div>
          <h2 className="text-3xl font-extrabold text-white leading-tight mb-4">
            Forgot your<br />password?
          </h2>
          <p className="text-blue-100 text-sm leading-relaxed mb-8">
            No worries — just enter your email and choose a new password. You'll be back to enriching data in seconds.
          </p>

          <div className="space-y-3">
            {[
              'Enter your registered email',
              'Choose a strong new password',
              'Sign in and get back to work',
            ].map((item, i) => (
              <div key={item} className="flex items-center gap-3">
                <div className="w-5 h-5 rounded-full bg-white/20 flex items-center justify-center flex-shrink-0 text-white text-xs font-bold">
                  {i + 1}
                </div>
                <span className="text-blue-100 text-sm">{item}</span>
              </div>
            ))}
          </div>
        </div>

        <p className="text-blue-200 text-xs">© 2025 Data Enrichment. All rights reserved.</p>
      </div>

      {/* ── Right panel ── */}
      <div className="flex-1 flex items-center justify-center p-6">
        <div className="w-full max-w-md">

          {/* Mobile logo */}
          <div className="flex justify-center mb-8 lg:hidden">
            <img
               src="./logonew.jpeg"
              alt="Logo"
              className="w-16 h-16 rounded-full object-cover ring-4 ring-white shadow-md"
              onError={e => e.target.style.display = 'none'}
            />
          </div>

          <div className="bg-white rounded-2xl shadow-sm border border-gray-200 p-8">

            {/* Back link */}
            <Link to="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-gray-600 transition-colors mb-6">
              <ArrowLeft className="w-4 h-4" />
              Back to login
            </Link>

            <h1 className="text-2xl font-extrabold text-gray-900 mb-1">Reset your password</h1>
            <p className="text-gray-500 text-sm mb-6">Enter your email and choose a new password</p>

            {/* Alerts */}
            {error && (
              <div className="mb-5 flex items-start gap-2.5 bg-red-50 border border-red-200 text-red-700 text-sm px-4 py-3 rounded-xl">
                <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {error}
              </div>
            )}
            {success && (
              <div className="mb-5 flex items-start gap-2.5 bg-green-50 border border-green-200 text-green-700 text-sm px-4 py-3 rounded-xl">
                <CheckCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
                {success}
              </div>
            )}

            <div className="space-y-4">
              {/* Email */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Email Address
                </label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type="email"
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition"
                    placeholder="your@email.com"
                  />
                </div>
              </div>

              {/* New Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showNew ? 'text' : 'password'}
                    value={newPassword}
                    onChange={e => setNewPassword(e.target.value)}
                    className="w-full pl-10 pr-10 py-3 text-sm bg-gray-50 border border-gray-200 rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition"
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowNew(!showNew)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showNew ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>

                {/* Strength bar */}
                {strength && (
                  <div className="mt-2">
                    <div className="w-full h-1 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full rounded-full transition-all duration-300 ${strength.color} ${strength.width}`} />
                    </div>
                    <p className="text-xs text-gray-400 mt-1">{strength.label}</p>
                  </div>
                )}
              </div>

              {/* Confirm Password */}
              <div>
                <label className="block text-xs font-semibold text-gray-500 uppercase tracking-wider mb-1.5">
                  Confirm New Password
                </label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                  <input
                    type={showConfirm ? 'text' : 'password'}
                    value={confirmPassword}
                    onChange={e => setConfirmPassword(e.target.value)}
                    onKeyPress={e => e.key === 'Enter' && handleReset(e)}
                    className={`w-full pl-10 pr-10 py-3 text-sm bg-gray-50 border rounded-xl focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent focus:bg-white transition
                      ${confirmPassword && confirmPassword !== newPassword ? 'border-red-300' : 'border-gray-200'}
                      ${confirmPassword && confirmPassword === newPassword ? 'border-green-300' : ''}
                    `}
                    placeholder="••••••••"
                  />
                  <button
                    type="button"
                    onClick={() => setShowConfirm(!showConfirm)}
                    className="absolute right-3.5 top-1/2 -translate-y-1/2 text-gray-400 hover:text-gray-600"
                  >
                    {showConfirm ? <EyeOff className="w-4 h-4" /> : <Eye className="w-4 h-4" />}
                  </button>
                </div>
                {confirmPassword && confirmPassword !== newPassword && (
                  <p className="text-xs text-red-500 mt-1">Passwords don't match</p>
                )}
                {confirmPassword && confirmPassword === newPassword && (
                  <p className="text-xs text-green-500 mt-1">Passwords match ✓</p>
                )}
              </div>

              {/* Submit */}
              <button
                onClick={handleReset}
                disabled={loading}
                className="w-full flex items-center justify-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-400 disabled:cursor-not-allowed text-white text-sm font-semibold py-3.5 rounded-xl transition-colors shadow-sm mt-2"
              >
                {loading ? (
                  <>
                    <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
                      <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                      <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8H4z" />
                    </svg>
                    Resetting Password...
                  </>
                ) : (
                  <><KeyRound className="w-4 h-4" /> Reset Password</>
                )}
              </button>
            </div>

            <p className="text-center text-sm text-gray-500 mt-6">
              Remembered it?{' '}
              <Link to="/" className="text-blue-600 hover:text-blue-700 font-semibold">
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}