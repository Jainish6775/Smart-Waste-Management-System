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
      <HeaderBar
        title="Collection Stop Sequence Checklist"
        subtitle="Ordered collection route for Vehicle T101 — update stop status & upload before/after photos upon collection"
      />

      <div className="space-y-4 max-w-4xl mx-auto">
        {stops.map((stop) => (
          <div
            key={stop.sequence}
            className={`glass-panel p-6 rounded-2xl border transition-all space-y-4 ${
              stop.status === 'RESOLVED'
                ? 'border-emerald-500/30 bg-emerald-950/10 opacity-75'
                : stop.sequence === 1
                ? 'border-rose-500/40 bg-rose-950/20 shadow-lg shadow-rose-950/30'
                : 'border-slate-800 bg-slate-900/60'
            }`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
              <div className="flex items-start gap-4">
                <div className="w-10 h-10 rounded-xl bg-slate-800 border border-slate-700 text-base font-extrabold flex items-center justify-center text-white font-heading shrink-0">
                  #{stop.sequence}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-400 text-base font-heading">
                      {stop.id}
                    </span>
                    <span className="text-xs text-slate-400 font-mono">• ETA: {stop.eta}</span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{stop.description}</h3>
                  <p className="text-xs text-slate-400 mt-0.5 font-mono">📍 {stop.address}</p>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge value={stop.priorityLevel} type="priority" />
                <StatusBadge value={stop.status} type="status" />
              </div>
            </div>

            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pt-1">
              <div className="text-xs text-slate-300">
                Priority Score: <span className="font-extrabold text-emerald-400 font-heading">{stop.priorityScore} / 100</span>
              </div>

              <div className="flex flex-wrap items-center gap-2">
                {stop.status === 'PENDING' && (
                  <button
                    onClick={() => updateStopStatus(stop.sequence, 'EN_ROUTE')}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors cursor-pointer"
                  >
                    🧭 Start Navigation
                  </button>
                )}

                {stop.status === 'EN_ROUTE' && (
                  <button
                    onClick={() => updateStopStatus(stop.sequence, 'COLLECTING')}
                    className="px-3.5 py-1.5 rounded-lg bg-amber-500/20 hover:bg-amber-500/30 text-amber-300 border border-amber-500/30 text-xs font-semibold transition-colors cursor-pointer"
                  >
                    📍 Arrived at Site
                  </button>
                )}

                <Link
                  to={`/driver/incident/${stop.id}`}
                  className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  <span>📷 Upload Before/After Photos</span>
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
