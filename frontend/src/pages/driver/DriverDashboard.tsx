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
      <HeaderBar
        title="Driver Operations Portal"
        subtitle="Assigned collection routes, real-time stop updates & before/after resolution evidence upload"
      />

      {/* Driver Operational KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <KPICard title="Vehicle Assigned" value="T101" icon="🚛" subtitle="Cap: 5000 kg" accentColor="sky" />
        <KPICard title="Current Truck Load" value="1,200 kg" change="24%" isPositive icon="⚖️" subtitle="24% Capacity used" accentColor="emerald" />
        <KPICard title="Remaining Stops" value="3" icon="📍" subtitle="Route Code R-1001" accentColor="amber" />
        <KPICard title="Completed Today" value="5" change="100%" isPositive icon="✅" subtitle="Verified collected" accentColor="indigo" />
      </div>

      {/* Current Stop Focus Card */}
      <div className="glass-panel rounded-2xl p-6 border border-emerald-500/40 bg-gradient-to-r from-emerald-950/30 via-slate-900 to-slate-900 relative overflow-hidden">
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">NEXT STOP #1 IN PROGRESS</span>
            </div>
            <h2 className="text-2xl font-extrabold text-white mt-1 font-heading">INC-1026 • Ward 7 Main Gate</h2>
            <p className="text-xs text-slate-300 mt-1">Waste Burning • Priority 96 CRITICAL • ETA: 10 mins</p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/driver/incident/INC-1026"
              className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-lg shadow-emerald-950/50 transition-all flex items-center gap-2"
            >
              <span>📷 Start Collection & Upload Before Photo</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Stop Sequence List */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white font-heading">Route Sequence (R-1001)</h2>
          <Link to="/driver/stops" className="text-xs font-semibold text-emerald-400 hover:underline">
            View All Stops →
          </Link>
        </div>

        <div className="space-y-3">
          {assignedStops.map((stop) => (
            <div
              key={stop.id}
              className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-center gap-4">
                <div className="w-9 h-9 rounded-xl bg-slate-800 text-emerald-400 font-bold text-sm flex items-center justify-center border border-slate-700">
                  #{stop.seq}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-white text-sm">{stop.id}</span>
                    <StatusBadge value={stop.priorityLevel} type="priority" />
                  </div>
                  <div className="text-xs text-slate-300 font-medium mt-0.5">{stop.location}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-slate-400">ETA: {stop.eta}</span>
                <StatusBadge value={stop.status} type="status" />
                <Link
                  to={`/driver/incident/${stop.id}`}
                  className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors"
                >
                  Manage Stop →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
