import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { useAuth } from '../../context/AuthContext';
import { useNavigate } from 'react-router-dom';

export default function DriverProfile() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [shiftStatus, setShiftStatus] = useState('ACTIVE_ON_DUTY');
  const [shiftMessage, setShiftMessage] = useState<string | null>(null);

  const handleShiftChange = (status: string) => {
    setShiftStatus(status);
    setShiftMessage(`Shift status updated to ${status.replace(/_/g, ' ')}`);
    setTimeout(() => setShiftMessage(null), 3000);
  };

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <HeaderBar
        title="Driver Credentials & Fleet Profile"
        subtitle="Municipal driver profile, assigned vehicle telemetry and shift status controls"
      />

      {shiftMessage && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{shiftMessage}</span>
        </div>
      )}

      {/* Driver Identity Card */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 shadow-xl relative overflow-hidden">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800/80 pb-5">
          <div className="flex items-center gap-4">
            <div className="w-16 h-16 rounded-2xl bg-gradient-to-tr from-emerald-600 to-teal-400 text-white font-extrabold text-2xl flex items-center justify-center shadow-lg shadow-emerald-950">
              {user?.name?.charAt(0) || 'D'}
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h2 className="text-xl font-extrabold text-white font-heading">{user?.name || 'Municipal Fleet Driver'}</h2>
                <span className="text-[10px] font-extrabold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 font-mono">
                  DRIVER • GOLD TIER
                </span>
              </div>
              <p className="text-xs text-slate-400 font-mono mt-0.5">{user?.email || 'driver@nirvana.demo'}</p>
              <div className="text-xs text-emerald-400 font-bold mt-1">🚛 Assigned Vehicle: T101 (GJ-01-WW-1001)</div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {['ACTIVE_ON_DUTY', 'ON_BREAK', 'OFF_DUTY'].map((st) => (
              <button
                key={st}
                onClick={() => handleShiftChange(st)}
                className={`px-3 py-1.5 rounded-xl text-xs font-bold transition-all cursor-pointer ${
                  shiftStatus === st
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950'
                    : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {st.replace(/_/g, ' ')}
              </button>
            ))}
          </div>
        </div>

        {/* Fleet KPI Grid */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
          <div className="animate-fade-up stagger-1">
            <KPICard title="Shift Hours (Month)" value="142 hrs" icon="⏱️" subtitle="Full Attendance" accentColor="emerald" />
          </div>
          <div className="animate-fade-up stagger-2">
            <KPICard title="On-Time Arrival SLA" value="96.8%" change="+2.1%" isPositive={true} icon="⚡" subtitle="Top 5% Drivers" accentColor="sky" />
          </div>
          <div className="animate-fade-up stagger-3">
            <KPICard title="Clean City Rank" value="#2" icon="🏆" subtitle="Ahmedabad Zone 1" accentColor="amber" />
          </div>
        </div>

        {/* Vehicle Telemetry & Details */}
        <div className="space-y-3 pt-2">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
            Assigned Truck Telemetry (Vehicle T101)
          </h3>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
            <div className="p-3.5 rounded-xl bg-[#030712] border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Vehicle Model</span>
              <span className="font-bold text-white">Tata Prima 2830.K Heavy Compactor (5T)</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#030712] border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Commercial License</span>
              <span className="font-mono font-bold text-emerald-400">GJ-01-2021-COMM-4819</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#030712] border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Base Depot</span>
              <span className="font-bold text-white">Central Municipal Depot #3, Zone 1</span>
            </div>
            <div className="p-3.5 rounded-xl bg-[#030712] border border-slate-800">
              <span className="text-slate-400 block mb-0.5">Route Engine</span>
              <span className="font-mono font-bold text-teal-400">Google OR-Tools VRP Solver</span>
            </div>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            onClick={handleLogout}
            className="px-5 py-2 rounded-xl bg-rose-500/15 hover:bg-rose-500/25 text-rose-400 border border-rose-500/30 font-bold text-xs transition-all cursor-pointer"
          >
            Sign Out of Driver Operations
          </button>
        </div>
      </div>
    </div>
  );
}
