import { useState } from 'react';
import { Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';

export default function DriverStops() {
  const [stops, setStops] = useState([
    {
      sequence: 1,
      id: 'INC-1026',
      category: 'WASTE_BURNING',
      description: 'Severe roadside dumping & waste burning near Ward 7 Main Gate',
      address: 'Ward 7 Main Gate, Market Square',
      priorityScore: 96,
      priorityLevel: 'CRITICAL',
      status: 'PENDING',
      eta: '10:45 AM (5 mins)',
    },
    {
      sequence: 2,
      id: 'INC-1024',
      category: 'OVERFLOWING_BIN',
      description: 'Overflowing bin spill near main market entrance',
      address: 'Market Road, Ward 1',
      priorityScore: 92,
      priorityLevel: 'CRITICAL',
      status: 'PENDING',
      eta: '11:05 AM (18 mins)',
    },
    {
      sequence: 3,
      id: 'INC-1025',
      category: 'ROADSIDE_DUMPING',
      description: 'Roadside dumping pile near station exit',
      address: 'Station Road, Ward 3',
      priorityScore: 84,
      priorityLevel: 'HIGH',
      status: 'PENDING',
      eta: '11:30 AM (40 mins)',
    },
    {
      sequence: 4,
      id: 'INC-982',
      category: 'PLASTIC_WASTE',
      description: 'Plastic waste pile near park entrance',
      address: 'Sector 12 Avenue',
      priorityScore: 48,
      priorityLevel: 'MEDIUM',
      status: 'RESOLVED',
      eta: 'Completed',
    },
  ]);

  const updateStopStatus = (sequence: number, newStatus: string) => {
    setStops((prev) =>
      prev.map((s) => (s.sequence === sequence ? { ...s, status: newStatus } : s))
    );
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Collection Stop Sequence Checklist"
          subtitle="Ordered collection route for Vehicle T101 — update stop status & upload before/after photos upon collection"
        />
      </div>

      {/* Progress overview */}
      <div className="animate-fade-up stagger-1 glass-panel p-4 rounded-xl border border-slate-800 shadow-xl">
        <div className="flex items-center justify-between text-xs mb-2">
          <span className="text-slate-300 font-bold flex items-center gap-1.5">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Route Progress
          </span>
          <span className="font-mono text-emerald-400 font-extrabold">
            {stops.filter(s => s.status === 'RESOLVED').length} / {stops.length} Stops Completed
          </span>
        </div>
        <div className="w-full h-3 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
          <div
            className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full animate-progress shadow-sm"
            style={{ width: `${(stops.filter(s => s.status === 'RESOLVED').length / stops.length) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="space-y-4 max-w-4xl mx-auto">
        {stops.map((stop, idx) => (
          <div
            key={stop.sequence}
            className={`animate-fade-up stagger-${idx + 2} glass-panel p-6 rounded-2xl border transition-all space-y-4 shadow-xl group relative overflow-hidden ${
              stop.status === 'RESOLVED'
                ? 'border-emerald-500/30 bg-emerald-950/10 opacity-80'
                : stop.sequence === 1
                ? 'border-rose-500/40 bg-rose-950/20 shadow-lg shadow-rose-950/30 animate-border-glow'
                : 'border-slate-800 bg-[#0b0f19]'
            }`}
          >
            {/* Ambient overlay */}
            {stop.sequence === 1 && stop.status !== 'RESOLVED' && (
              <div className="absolute inset-0 bg-gradient-to-r from-rose-500/5 to-transparent pointer-events-none rounded-2xl"></div>
            )}

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80 relative z-10">
              <div className="flex items-start gap-4">
                <div className={`w-10 h-10 rounded-xl text-base font-extrabold flex items-center justify-center font-heading shrink-0 border ${
                  stop.status === 'RESOLVED'
                    ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                    : stop.sequence === 1
                    ? 'bg-rose-500/20 text-rose-400 border-rose-500/40 animate-radar-rose'
                    : 'bg-slate-900 text-white border-slate-800'
                }`}>
                  {stop.status === 'RESOLVED' ? '✓' : `#${stop.sequence}`}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-400 text-base font-heading">
                      {stop.id}
                    </span>
                    <span className="text-xs text-slate-400 font-mono font-bold">• ETA: {stop.eta}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1 group-hover:text-emerald-200 transition-colors">{stop.description}</h3>
                  <p className="text-xs text-slate-400 font-medium mt-0.5 font-mono">📍 {stop.address}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge value={stop.priorityLevel} type="priority" />
                <StatusBadge value={stop.status} type="status" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1 relative z-10">
              <div className="text-xs text-slate-300 font-bold flex items-center gap-2">
                Priority Score:
                <span className="font-extrabold text-emerald-400 font-heading text-base">{stop.priorityScore} / 100</span>
                {/* Mini inline progress */}
                <div className="w-16 h-1.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50 inline-block ml-1">
                  <div
                    className={`h-full rounded-full animate-progress ${stop.priorityScore >= 90 ? 'bg-rose-500' : stop.priorityScore >= 70 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                    style={{ width: `${stop.priorityScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {stop.status === 'PENDING' && (
                  <button
                    onClick={() => updateStopStatus(stop.sequence, 'EN_ROUTE')}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer hover:scale-105 hover:border-emerald-500/40 hover:text-emerald-400"
                  >
                    🧭 Start Navigation
                  </button>
                )}

                {stop.status === 'EN_ROUTE' && (
                  <button
                    onClick={() => updateStopStatus(stop.sequence, 'COLLECTING')}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-bold transition-all cursor-pointer hover:scale-105 animate-pulse-glow"
                  >
                    📍 Arrived at Site
                  </button>
                )}

                {stop.status === 'COLLECTING' && (
                  <button
                    onClick={() => updateStopStatus(stop.sequence, 'RESOLVED')}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer hover:scale-105"
                  >
                    ✅ Mark Collected
                  </button>
                )}

                <Link
                  to={`/driver/incident/${stop.id}`}
                  className="btn-emerald-glow px-4 py-2 rounded-xl text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <span>📷 Upload Photos</span>
                  <span>→</span>
                </Link>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
