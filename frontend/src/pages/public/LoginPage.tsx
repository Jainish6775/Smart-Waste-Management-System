import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';
import type { UserRole } from '../../types';

export default function LoginPage() {
  const [role, setRole] = useState<UserRole>('CITIZEN');
  const [email, setEmail] = useState('citizen@nirvana.demo');
  const [password, setPassword] = useState('password123');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isBackendOffline, setIsBackendOffline] = useState(false);
  const { loginWithCredentials, loginDemo } = useAuth();
  const navigate = useNavigate();

  const handleRoleSelect = (selectedRole: UserRole) => {
    setRole(selectedRole);
    setError(null);
    setIsBackendOffline(false);
    if (selectedRole === 'CITIZEN') {
      setEmail('citizen@nirvana.demo');
      setPassword('password123');
    } else if (selectedRole === 'ADMIN') {
      setEmail('admin@nirvana.demo');
      setPassword('password123');
    } else if (selectedRole === 'DRIVER') {
      setEmail('driver@nirvana.demo');
      setPassword('password123');
    }
  };

  const handleDemoSignIn = () => {
    const user = loginDemo(role, email);
    const redirectMap: Record<UserRole, string> = {
      CITIZEN: '/citizen/dashboard',
      ADMIN: '/admin/dashboard',
      DRIVER: '/driver/dashboard',
    };
    navigate(redirectMap[user.role || role] || '/citizen/dashboard');
  };

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter your email and password.');
      return;
    }

    setLoading(true);
    setError(null);
    setIsBackendOffline(false);

    try {
      const user = await loginWithCredentials(email.trim(), password);
      const userRole = (user.role || role).toUpperCase() as UserRole;

      const redirectMap: Record<UserRole, string> = {
        CITIZEN: '/citizen/dashboard',
        ADMIN: '/admin/dashboard',
        DRIVER: '/driver/dashboard',
      };

      navigate(redirectMap[userRole] || '/citizen/dashboard');
    } catch (err: any) {
      const is502OrNetwork =
        err.response?.status === 502 ||
        err.code === 'ERR_NETWORK' ||
        err.code === 'ECONNREFUSED' ||
        !err.response;

      if (is502OrNetwork) {
        setIsBackendOffline(true);
        setError('Backend server (localhost:8080) is not running or unreachable.');
      } else {
        const msg =
          err.response?.data?.message ||
          err.response?.data?.error ||
          err.message ||
          'Authentication failed. Please check your credentials.';
        setError(msg);
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-64px)] flex items-center justify-center p-4 relative overflow-hidden bg-[#030712]">
      <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-96 h-96 bg-emerald-500/10 blur-[100px] rounded-full pointer-events-none"></div>

      <div className="bg-[#0b0f19] w-full max-w-md p-8 rounded-2xl border border-emerald-500/30 shadow-2xl relative z-10">
        <div className="text-center mb-6">
          <div className="w-12 h-12 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 mx-auto flex items-center justify-center text-2xl shadow-lg shadow-emerald-500/20 text-white mb-3">
            🌿
          </div>
          <h2 className="text-2xl font-extrabold text-white font-heading">Welcome Back</h2>
          <p className="text-xs text-slate-400 mt-1">Sign in to NIRVANA Smart City Portal</p>
        </div>

        {error && (
          <div className="mb-4 p-3.5 rounded-xl bg-red-950/40 border border-red-500/40 text-red-300 text-xs space-y-2 animate-shake">
            <div className="flex items-center gap-2">
              <span className="text-base">⚠️</span>
              <span>{error}</span>
            </div>
            {isBackendOffline && (
              <div className="pt-2 border-t border-red-500/20 flex items-center justify-between">
                <span className="text-[11px] text-slate-300">Teammate working on backend?</span>
                <button
                  type="button"
                  onClick={handleDemoSignIn}
                  className="px-2.5 py-1 rounded-lg bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-bold text-[11px] transition-all cursor-pointer shadow"
                >
                  ⚡ Use Demo Mode
                </button>
              </div>
            )}
          </div>
        )}

        <form onSubmit={handleLoginSubmit} className="space-y-4">
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider">
                Select Account Role
              </label>
              <span className="text-[10px] text-emerald-400 font-mono">Quick Switch</span>
            </div>
            <div className="grid grid-cols-3 gap-2">
              {(['CITIZEN', 'ADMIN', 'DRIVER'] as UserRole[]).map((r) => (
                <button
                  type="button"
                  key={r}
                  onClick={() => handleRoleSelect(r)}
                  className={`py-2 px-2 rounded-xl text-xs font-bold border transition-all cursor-pointer ${
                    role === r
                      ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-sm shadow-emerald-950'
                      : 'bg-slate-900 text-slate-400 border-slate-800 hover:text-white'
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Email Address
            </label>
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="user@nirvana.demo"
              className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm font-medium"
            />
          </div>

          <div>
            <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-1.5">
              Password
            </label>
            <input
              type="password"
              required
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              className="w-full px-4 py-3 rounded-xl bg-slate-900/90 border border-slate-800 text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 text-sm font-medium"
            />
          </div>

          <div className="space-y-2 pt-1">
            <button
              type="submit"
              disabled={loading}
              className="w-full py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 disabled:opacity-50 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all transform hover:-translate-y-0.5 cursor-pointer flex items-center justify-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                  <span>Connecting to Backend...</span>
                </>
              ) : (
                <span>Sign In with Backend API</span>
              )}
            </button>

            <button
              type="button"
              onClick={handleDemoSignIn}
              className="w-full py-2.5 rounded-xl bg-slate-900 hover:bg-slate-800 text-slate-300 border border-slate-800 hover:border-emerald-500/40 text-xs font-bold transition-all cursor-pointer flex items-center justify-center gap-1.5"
            >
              <span>⚡</span>
              <span>Instant Demo Sign In as {role} (Offline Mode)</span>
            </button>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-slate-800 text-center">
          <p className="text-xs text-slate-400">
            Don't have an account?{' '}
            <Link to="/register" className="text-emerald-400 font-bold hover:underline">
              Create Account
            </Link>
          </p>
          <div className="mt-3 flex items-center justify-center gap-1.5 text-[11px] text-slate-500">
            <span className="demo-badge">DUAL-MODE</span>
            <span>Supports Live Spring Boot API or Instant Demo Mode</span>
          </div>
        </div>
      </div>
    </div>
  );
}
