import { useState } from 'react';
import { useAuth } from '../../context/AuthContext';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { useNavigate } from 'react-router-dom';

export default function CitizenProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const [smsAlerts, setSmsAlerts] = useState(true);
  const [emailDigest, setEmailDigest] = useState(true);
  const [nearbyAlerts, setNearbyAlerts] = useState(false);
  const [saveSuccess, setSaveSuccess] = useState(false);

  const handleSavePreferences = (e: React.FormEvent) => {
    e.preventDefault();
    setSaveSuccess(true);
    setTimeout(() => setSaveSuccess(false), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="animate-fade-up">
        <HeaderBar
          title="Citizen Profile & Account"
          subtitle="Manage your personal details, reward points, and smart city notification preferences"
        />
      </div>

      {saveSuccess && (
        <div className="p-4 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-bold animate-fade-up flex items-center gap-2">
          <span>✓</span>
          <span>Notification preferences updated successfully.</span>
        </div>
      )}

      {/* User Info Header Card */}
      <div className="glass-panel rounded-2xl border border-slate-800 p-6 sm:p-8 shadow-xl relative overflow-hidden bg-gradient-to-r from-emerald-950/30 via-[#0b0f19] to-[#0b0f19]">
        <div className="flex flex-col sm:flex-row items-center sm:items-start justify-between gap-6">
          <div className="flex flex-col sm:flex-row items-center gap-5 text-center sm:text-left">
            <div className="w-20 h-20 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-4xl shadow-xl shadow-emerald-950 text-white font-heading font-extrabold">
              {user?.name ? user.name.charAt(0).toUpperCase() : '👤'}
            </div>
            <div>
              <div className="flex flex-wrap items-center justify-center sm:justify-start gap-2">
                <h2 className="text-2xl font-extrabold text-white font-heading">{user?.name || 'Citizen User'}</h2>
                <StatusBadge value={user?.role || 'CITIZEN'} type="category" />
              </div>
              <p className="text-slate-400 text-xs mt-1 font-mono">{user?.email || 'citizen@nirvana.demo'}</p>
              <div className="mt-2.5 flex flex-wrap items-center justify-center sm:justify-start gap-2 text-[11px] text-slate-400">
                <span className="bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-800">
                  ID: <span className="font-mono text-emerald-400 font-bold">{user?.id || 'usr_citizen'}</span>
                </span>
                <span className="bg-slate-900/90 px-2.5 py-1 rounded-lg border border-slate-800">
                  Status: <span className="text-emerald-400 font-bold">Active Citizen</span>
                </span>
              </div>
            </div>
          </div>

          <button
            onClick={handleLogout}
            className="px-4 py-2 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-bold transition-all cursor-pointer hover:scale-105 shrink-0"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Rewards & Eco-Impact Banner */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1 bg-[#030712]/80">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Clean City Rank</span>
          <div className="text-lg font-extrabold text-white font-heading flex items-center gap-1.5 mt-1">
            <span>🏆</span>
            <span>Eco Champion</span>
          </div>
          <span className="text-[11px] text-emerald-400 font-bold block">Top 5% active reporter</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1 bg-[#030712]/80">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Green Karma Points</span>
          <div className="text-2xl font-extrabold text-emerald-400 font-heading mt-1">420 pts</div>
          <span className="text-[11px] text-slate-400 block">+50 pts per verified cleanup</span>
        </div>

        <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-1 bg-[#030712]/80">
          <span className="text-xs text-slate-400 font-semibold uppercase tracking-wider block">Verified Cleanups</span>
          <div className="text-2xl font-extrabold text-white font-heading mt-1">8 Closed</div>
          <span className="text-[11px] text-indigo-400 font-bold block">100% resolution success</span>
        </div>
      </div>

      {/* Notification & Alert Settings Form */}
      <form onSubmit={handleSavePreferences} className="glass-panel rounded-2xl border border-slate-800 p-6 space-y-6 shadow-xl">
        <div>
          <h3 className="text-base font-bold text-white font-heading">Smart City Notification Preferences</h3>
          <p className="text-xs text-slate-400 mt-0.5">Choose how you receive collection and resolution updates</p>
        </div>

        <div className="space-y-4 text-xs divide-y divide-slate-800/80">
          <div className="pt-3 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">SMS Cleanup Status Alerts</span>
              <span className="text-slate-400 text-[11px]">Receive SMS notification when a truck is dispatched to your reported spot</span>
            </div>
            <input
              type="checkbox"
              checked={smsAlerts}
              onChange={(e) => setSmsAlerts(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="pt-3 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">Daily Clean City Digest</span>
              <span className="text-slate-400 text-[11px]">Receive daily summary of ward cleanliness and resolved incidents</span>
            </div>
            <input
              type="checkbox"
              checked={emailDigest}
              onChange={(e) => setEmailDigest(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
            />
          </div>

          <div className="pt-3 flex items-center justify-between">
            <div>
              <span className="font-bold text-white block">Nearby Waste Hotspot Alerts</span>
              <span className="text-slate-400 text-[11px]">Get alerted if high-overflow bins are predicted in your 500m vicinity</span>
            </div>
            <input
              type="checkbox"
              checked={nearbyAlerts}
              onChange={(e) => setNearbyAlerts(e.target.checked)}
              className="w-4 h-4 rounded accent-emerald-500 cursor-pointer"
            />
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="submit"
            className="btn-emerald-glow px-6 py-2.5 rounded-xl text-white font-bold text-xs cursor-pointer"
          >
            Save Preferences
          </button>
        </div>
      </form>
    </div>
  );
}
