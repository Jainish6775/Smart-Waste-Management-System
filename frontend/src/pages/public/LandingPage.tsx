import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

export default function LandingPage() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loginLoading, setLoginLoading] = useState(false);
  const [loginError, setLoginError] = useState<string | null>(null);

  const { loginWithCredentials } = useAuth();
  const navigate = useNavigate();

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim() || !password) {
      setLoginError('Please enter your email and password.');
      return;
    }

    setLoginLoading(true);
    setLoginError(null);

    try {
      const user = await loginWithCredentials(email.trim(), password);
      const userRole = (user.role || 'CITIZEN').toUpperCase() as UserRole;

      if (userRole === 'ADMIN') {
        navigate('/admin/dashboard');
      } else if (userRole === 'DRIVER') {
        navigate('/driver/dashboard');
      } else {
        navigate('/citizen/dashboard');
      }
    } catch (err: any) {
      const msg =
        err.response?.data?.message ||
        err.response?.data?.error ||
        err.message ||
        'Authentication failed. Please check your credentials and try again.';
      setLoginError(msg);
    } finally {
      setLoginLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] relative flex items-center justify-center p-4 sm:p-6 lg:p-12 overflow-hidden bg-[#030712] selection:bg-emerald-500 selection:text-white transition-colors duration-300">
      {/* Subtle Ambient Background Glow for Dark Mode */}
      <div className="absolute top-1/3 left-1/4 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[350px] bg-emerald-500/10 blur-[130px] rounded-full pointer-events-none"></div>
      <div className="absolute bottom-1/3 right-1/4 w-[400px] h-[300px] bg-teal-500/10 blur-[120px] rounded-full pointer-events-none"></div>

      <div className="max-w-6xl w-full mx-auto relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* ============================================================
              LEFT SIDE: CLEAN PLATFORM INFORMATION
              ============================================================ */}
          <div className="lg:col-span-7 space-y-6 text-left animate-fade-up">
            {/* System Online Badge */}
            <div className="inline-flex items-center gap-2 px-3.5 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase tracking-wider shadow-sm">
              <span className="relative flex h-2 w-2">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2 w-2 bg-emerald-500"></span>
              </span>
              <span>NIRVANA • Smart Waste Platform</span>
            </div>

            {/* Main Headline */}
            <h1 className="text-3xl sm:text-5xl lg:text-6xl font-extrabold text-white tracking-tight leading-[1.15] font-heading">
              Predict Waste Before It <br />
              <span className="gradient-text-emerald">
                Becomes a Problem
              </span>
            </h1>

            <p className="text-sm sm:text-base text-slate-300 max-w-xl leading-relaxed">
              Transforming municipal waste collection with intelligent geo-reporting, automated priority dispatching, and optimized route coordination for clean smart cities.
            </p>

            {/* Minimal Clean Feature Points */}
            <div className="space-y-3 pt-2">
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/20 shrink-0">
                  ✓
                </span>
                <span>Fast & easy citizen geo-reporting with photo evidence</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/20 shrink-0">
                  ✓
                </span>
                <span>Real-time automated priority dispatching & vehicle routing</span>
              </div>
              <div className="flex items-center gap-3 text-sm text-slate-300">
                <span className="w-7 h-7 rounded-lg bg-emerald-500/10 text-emerald-400 flex items-center justify-center font-bold text-xs border border-emerald-500/20 shrink-0">
                  ✓
                </span>
                <span>Verified before/after clean ground resolution tracking</span>
              </div>
            </div>
          </div>

          {/* ============================================================
              RIGHT SIDE: STREAMLINED LOGIN SECTION
              ============================================================ */}
          <div className="lg:col-span-5 animate-slide-right">
            <div className="glass-panel p-7 sm:p-8 rounded-3xl border border-slate-800 shadow-2xl relative overflow-hidden bg-[#0b0f19]">
              <div className="text-center mb-6">
                <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 mx-auto flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/20 text-white mb-3">
                  🌿
                </div>
                <h2 className="text-2xl font-extrabold text-white font-heading">Sign In to NIRVANA</h2>
                <p className="text-xs text-slate-400 mt-1">Access your Smart Waste Account</p>
              </div>

              {loginError && (
                <div className="mb-4 p-3.5 rounded-xl bg-red-950/50 border border-red-500/40 text-red-300 text-xs flex items-start gap-2.5 animate-shake">
                  <span className="text-base leading-none">⚠️</span>
                  <div className="flex-1">
                    <span className="font-semibold block">{loginError}</span>
                  </div>
                </div>
              )}

              <form onSubmit={handleLoginSubmit} className="space-y-4">
                {/* Email Address */}
                <div>
                  <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
                    Email Address
                  </label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="Enter registered email"
                    className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm font-medium"
                  />
                </div>

                {/* Password Input */}
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                      Password
                    </label>
                  </div>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      required
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Enter password"
                      className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm font-medium pr-10"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-slate-400 hover:text-slate-200 text-sm focus:outline-none cursor-pointer"
                    >
                      {showPassword ? '👁️' : '🔒'}
                    </button>
                  </div>
                </div>

                {/* Submit Button */}
                <div className="pt-2">
                  <button
                    type="submit"
                    disabled={loginLoading}
                    className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
                  >
                    {loginLoading ? (
                      <>
                        <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                        <span>Authenticating...</span>
                      </>
                    ) : (
                      <span>Sign In to Account →</span>
                    )}
                  </button>
                </div>
              </form>

              <div className="mt-6 pt-6 border-t border-slate-800 text-center">
                <p className="text-xs text-slate-400">
                  Don't have an account yet?{' '}
                  <Link to="/register" className="text-emerald-400 font-bold hover:underline">
                    Create an Account
                  </Link>
                </p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
