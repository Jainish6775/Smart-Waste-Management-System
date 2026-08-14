import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Route } from '../../types';

export default function DriverDashboard() {
  const [route, setRoute] = useState<Route | any>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDriverRoute();
  }, []);

  const fetchDriverRoute = async () => {
    setLoading(true);
    try {
      const res = await api.get('/routes/active?driverId=driver_t101');
      if (res.data?.data) {
        setRoute(res.data.data);
      }
    } catch {
      // Fallback demo active route
      setRoute({
        id: 'route_1001',
        routeCode: 'R-1001',
        vehicleCode: 'T101',
        driverId: 'driver_t101',
        totalDistanceKm: 6.8,
        estimatedDurationMinutes: 28,
        currentLoadKg: 2400,
        capacityKg: 5000,
        stops: [
          {
            sequence: 1,
            incidentId: 'INC-1026',
            description: 'Severe roadside dumping & waste burning near Ward 7 Main Gate',
            address: 'Ward 7 Main Gate, Market Square',
            priorityScore: 96,
            priorityLevel: 'CRITICAL',
            wasteCategory: 'WASTE_BURNING',
            status: 'EN_ROUTE',
            eta: '10 mins',
          },
          {
            sequence: 2,
            incidentId: 'INC-1024',
            description: 'Overflowing garbage bin spill near main market entrance',
            address: 'Market Road, Ward 1',
            priorityScore: 92,
            priorityLevel: 'CRITICAL',
            wasteCategory: 'OVERFLOWING_BIN',
            status: 'PENDING',
            eta: '25 mins',
          },
          {
            sequence: 3,
            incidentId: 'INC-1025',
            description: 'Roadside dumping pile near station exit',
            address: 'Station Road, Ward 3',
            priorityScore: 84,
            priorityLevel: 'HIGH',
            wasteCategory: 'ROADSIDE_DUMPING',
            status: 'PENDING',
            eta: '42 mins',
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  const stops = route?.stops || [];
  const nextStop = stops.find((s: any) => s.status !== 'RESOLVED' && s.status !== 'COLLECTED') || stops[0];
  const currentLoad = route?.currentLoadKg || 2400;
  const maxCapacity = route?.capacityKg || 5000;
  const loadPct = Math.round((currentLoad / maxCapacity) * 100);
  const remainingCount = stops.filter((s: any) => s.status !== 'RESOLVED' && s.status !== 'COLLECTED').length;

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
        <div className="animate-fade-up stagger-1">
          <KPICard title="Assigned Truck" value={route?.vehicleCode || 'T101'} icon="🚛" subtitle="Compactor 5T" accentColor="sky" />
        </div>
        <div className="animate-fade-up stagger-2">
          <KPICard
            title="Current Truck Load"
            value={`${currentLoad.toLocaleString()} kg`}
            change={`${loadPct}%`}
            isPositive={loadPct < 85}
            icon="⚖️"
            subtitle={`${loadPct}% Capacity`}
            accentColor="emerald"
          />
        </div>
        <div className="animate-fade-up stagger-3">
          <KPICard title="Remaining Stops" value={remainingCount} icon="📍" subtitle={`Route ${route?.routeCode || 'R-1001'}`} accentColor="amber" />
        </div>
        <div className="animate-fade-up stagger-4">
          <KPICard title="Est. Duration" value={`${route?.estimatedDurationMinutes || 28} mins`} icon="⚡" subtitle={`${route?.totalDistanceKm || 6.8} km path`} accentColor="indigo" />
        </div>
      </div>

      {/* Current Active Next Stop Highlight Card */}
      {nextStop && (
        <div className="animate-scale-in stagger-2 glass-panel rounded-2xl p-6 border border-emerald-500/40 bg-gradient-to-r from-emerald-950/50 via-[#0b0f19] to-[#0b0f19] relative overflow-hidden shadow-2xl group animate-border-glow">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-6 relative z-10">
            <div>
              <div className="flex items-center gap-2 mb-1.5">
                <span className="w-3 h-3 rounded-full bg-emerald-400 animate-ping"></span>
                <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-2.5 py-0.5 rounded border border-emerald-500/30">
                  NEXT TARGET STOP #{nextStop.sequence || 1} • {nextStop.status || 'EN_ROUTE'}
                </span>
              </div>
              <h2 className="text-2xl font-extrabold text-white mt-1 font-heading group-hover:text-emerald-200 transition-colors">
                {nextStop.incidentId} • {nextStop.address}
              </h2>
              <p className="text-xs text-slate-300 font-semibold mt-1">
                {nextStop.description || 'Priority collection stop'} • Score: <b className="text-emerald-400">{nextStop.priorityScore}/100</b>
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <Link
                to="/driver/route"
                className="px-4 py-3 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-1.5"
              >
                <span>🗺️ Live Navigation</span>
              </Link>
              <Link
                to={`/driver/incident/${nextStop.incidentId}`}
                className="btn-emerald-glow px-6 py-3 rounded-xl text-white font-extrabold text-xs flex items-center gap-2"
              >
                <span>📷 Upload Cleanup Evidence</span>
                <span>→</span>
              </Link>
            </div>
          </div>

          {/* Animated Truck Load Progress */}
          <div className="mt-5 pt-4 border-t border-slate-800/60 relative z-10">
            <div className="flex items-center justify-between text-xs mb-1.5">
              <span className="text-slate-400 font-bold">Vehicle T101 Payload Capacity</span>
              <span className="font-mono text-emerald-400 font-extrabold">
                {currentLoad.toLocaleString()} / {maxCapacity.toLocaleString()} kg ({loadPct}%)
              </span>
            </div>
            <div className="w-full h-2.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
              <div
                className={`h-full rounded-full animate-progress shadow-sm ${
                  loadPct > 80 ? 'bg-rose-500' : loadPct > 50 ? 'bg-amber-500' : 'bg-gradient-to-r from-emerald-500 to-teal-400'
                }`}
                style={{ width: `${Math.min(loadPct, 100)}%` }}
              ></div>
            </div>
          </div>
        </div>
      )}

      {/* Stop Sequence List */}
      <div className="animate-fade-up stagger-4 glass-panel rounded-2xl p-6 border border-slate-800 shadow-xl space-y-4">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Assigned Stop Sequence ({stops.length} Stops)
          </h2>
          <Link to="/driver/stops" className="text-xs font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors">
            View Stops Checklist →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading assigned collection stops...</div>
        ) : (
          <div className="space-y-3">
            {stops.map((stop: any, idx: number) => (
              <div
                key={stop.incidentId || idx}
                className="interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-4 hover:border-slate-700 transition-all"
              >
                <div className="flex items-center gap-4">
                  <div
                    className={`w-10 h-10 rounded-xl font-extrabold text-sm flex items-center justify-center border shadow-sm ${
                      idx === 0
                        ? 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40'
                        : 'bg-slate-900 text-white border-slate-800'
                    }`}
                  >
                    #{stop.sequence || idx + 1}
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-emerald-400 text-sm">{stop.incidentId}</span>
                      <StatusBadge value={stop.priorityLevel || (stop.priorityScore >= 90 ? 'CRITICAL' : 'HIGH')} type="priority" />
                    </div>
                    <div className="text-xs text-slate-300 font-bold mt-0.5">{stop.address}</div>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-end sm:self-auto">
                  <StatusBadge value={stop.status || 'PENDING'} type="status" />
                  <Link
                    to={`/driver/incident/${stop.incidentId}`}
                    className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all"
                  >
                    Collect / Verify →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
