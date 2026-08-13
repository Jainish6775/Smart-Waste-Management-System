import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';

export default function DriverDashboard() {
  const assignedStops = [
    {
      seq: 1,
      id: 'INC-1026',
      location: 'Ward 7 Main Gate',
      priorityScore: 96,
      priorityLevel: 'CRITICAL',
      category: 'WASTE_BURNING',
      status: 'EN_ROUTE',
      eta: '10 mins',
    },
    {
      seq: 2,
      id: 'INC-1024',
      location: 'Market Road, Ward 1',
      priorityScore: 92,
      priorityLevel: 'CRITICAL',
      category: 'OVERFLOWING_BIN',
      status: 'PENDING',
      eta: '25 mins',
    },
    {
      seq: 3,
      id: 'INC-1025',
      location: 'Station Road, Ward 3',
      priorityScore: 84,
      priorityLevel: 'HIGH',
      category: 'ROADSIDE_DUMPING',
      status: 'PENDING',
      eta: '42 mins',
    },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Driver Operations Portal"
          subtitle="Assigned collection routes, real-time stop updates & before/after resolution evidence upload"
        />
      </div>

      {/* Driver Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { title: 'Vehicle Assigned', value: 'T101', icon: '🚛', subtitle: 'Cap: 5000 kg', accentColor: 'sky' as const },
          { title: 'Current Truck Load', value: '1,200 kg', change: '24%', isPositive: true, icon: '⚖️', subtitle: '24% Capacity', accentColor: 'emerald' as const },
          { title: 'Remaining Stops', value: 3, icon: '📍', subtitle: 'Route R-1001', accentColor: 'amber' as const },
          { title: 'Completed Today', value: 5, change: '100%', isPositive: true, icon: '✅', subtitle: 'Verified', accentColor: 'indigo' as const },
        ].map((kpi, idx) => (
          <div key={kpi.title} className={`animate-fade-up stagger-${idx + 1}`}>
            <KPICard {...kpi} />
          </div>
        ))}
      </div>

      {/* Current Stop Focus Card with Radar Pulse */}
      <div className="animate-scale-in stagger-2 glass-panel rounded-2xl p-6 border border-emerald-500/40 bg-gradient-to-r from-emerald-950/50 via-[#0b0f19] to-[#0b0f19] relative overflow-hidden shadow-2xl hover:border-emerald-500/60 transition-all duration-300 group animate-border-glow">
        {/* Ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500 pointer-events-none"></div>

        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
          <div>
            <div className="flex items-center gap-2 mb-1">
              <span className="w-3 h-3 rounded-full bg-emerald-400 animate-radar"></span>
              <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/30">
                NEXT STOP #1 IN PROGRESS
              </span>
            </div>
            <h2 className="text-2xl font-extrabold text-white mt-1 font-heading group-hover:text-emerald-200 transition-colors">INC-1026 • Ward 7 Main Gate</h2>
            <p className="text-xs text-slate-300 font-semibold mt-1">Waste Burning • Priority 96 CRITICAL • ETA: 10 mins</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/driver/incident/INC-1026"
              className="btn-emerald-glow px-6 py-3 rounded-xl text-white font-extrabold text-xs flex items-center gap-2"
            >
              <span>📷 Start Collection</span>
              <span>→</span>
            </Link>
          </div>
        </div>

        {/* Animated Truck Load Progress */}
        <div className="mt-4 pt-4 border-t border-slate-800/60 relative z-10">
          <div className="flex items-center justify-between text-xs mb-1.5">
            <span className="text-slate-400 font-bold">Truck Payload Used</span>
            <span className="font-mono text-emerald-400 font-extrabold">1,200 / 5,000 kg (24%)</span>
          </div>
          <div className="w-full h-2.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
            <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full animate-progress shadow-sm" style={{ width: '24%' }}></div>
          </div>
        </div>
      </div>

      {/* Stop Sequence List with Staggered Row Animations */}
      <div className="animate-fade-up stagger-4 glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Route Sequence (R-1001)
          </h2>
          <Link to="/driver/stops" className="text-xs font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors">
            View All Stops →
          </Link>
        </div>

        <div className="space-y-3">
          {assignedStops.map((stop, idx) => (
            <div
              key={stop.id}
              className={`animate-slide-left stagger-${idx + 4} interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-center gap-4">
                <div className={`w-10 h-10 rounded-xl font-extrabold text-sm flex items-center justify-center border shadow-sm ${
                  stop.seq === 1
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40 shadow-emerald-950 animate-radar'
                    : 'bg-slate-900 text-white border-slate-800 shadow-slate-950'
                }`}>
                  #{stop.seq}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-400 text-sm">{stop.id}</span>
                    <StatusBadge value={stop.priorityLevel} type="priority" />
                  </div>
                  <div className="text-xs text-slate-300 font-bold mt-0.5">{stop.location}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400 font-bold">ETA: {stop.eta}</span>
                <StatusBadge value={stop.status} type="status" />
                <Link
                  to={`/driver/incident/${stop.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all hover:scale-105 hover:shadow-md hover:shadow-emerald-950/40"
                >
                  Manage →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
