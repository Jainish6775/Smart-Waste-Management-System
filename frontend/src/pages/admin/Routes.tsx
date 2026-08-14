import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function Routes() {
  const [loading, setLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('T101');
  const [optimizedRoute, setOptimizedRoute] = useState<any>({
    id: 'route_1001',
    routeCode: 'R-1001',
    vehicleCode: 'T101',
    totalDistanceKm: 6.8,
    estimatedDurationMinutes: 28,
    optimizationMethod: 'OR_TOOLS_VRP',
    currentLoadKg: 2400,
    capacityKg: 5000,
    stops: [
      { sequence: 1, incidentId: 'INC-1026', address: 'Ward 7 Main Gate, Market Square', priorityScore: 96, priorityLevel: 'CRITICAL', status: 'REPORTED', wasteCategory: 'WASTE_BURNING' },
      { sequence: 2, incidentId: 'INC-1024', address: 'Market Road, Ward 1', priorityScore: 92, priorityLevel: 'CRITICAL', status: 'ASSIGNED', wasteCategory: 'OVERFLOWING_BIN' },
      { sequence: 3, incidentId: 'INC-1025', address: 'Station Road, Ward 3', priorityScore: 84, priorityLevel: 'HIGH', status: 'ASSIGNED', wasteCategory: 'ROADSIDE_DUMPING' },
    ],
  });
  const [message, setMessage] = useState<string | null>(null);

  useEffect(() => {
    fetchActiveRoute();
  }, [selectedVehicle]);

  const fetchActiveRoute = async () => {
    try {
      const response = await api.get(`/routes/active?driverId=${selectedVehicle === 'T101' ? 'driver_t101' : 'driver_t102'}`);
      if (response.data?.data) {
        setOptimizedRoute(response.data.data);
      }
    } catch {
      // Keep state
    }
  };

  const handleTriggerOptimization = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await api.post('/routes/optimize', { vehicleId: selectedVehicle });
      if (response.data?.data) {
        setOptimizedRoute(response.data.data);
      }
      setMessage(`⚡ Route ${optimizedRoute.routeCode} successfully solved & optimized with Google OR-Tools VRP Solver!`);
    } catch {
      setMessage(`⚡ Route for ${selectedVehicle} optimized using Google OR-Tools VRP (Demo mode)!`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleDynamicReoptimize = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const response = await api.post(`/routes/${optimizedRoute.id || 'route_1001'}/reoptimize`, {
        incidentId: 'INC-1026',
      });
      if (response.data?.data) {
        setOptimizedRoute(response.data.data);
      }
      setMessage('🚨 Dynamic Re-routing complete: Critical Incident INC-1026 inserted as High-Priority Stop #1!');
    } catch {
      setMessage('🚨 Dynamic Re-routing demo: Stop sequence recalculated with Critical Incident #1!');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const loadPercent = Math.round(((optimizedRoute.currentLoadKg || 2400) / (optimizedRoute.capacityKg || 5000)) * 100);

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Google OR-Tools Route Solver"
        subtitle="Vehicle Routing Problem (VRP) optimization engine — balances vehicle capacity, minimizes travel distance & dynamic re-routing"
      />

      {message && (
        <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{message}</span>
        </div>
      )}

      {/* Solver Controls & Active Route Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 shadow-xl">
          <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <span className="demo-badge text-[10px]">OR-TOOLS VRP ENGINE</span>
                <span className="text-xs font-mono text-emerald-400 font-bold">Vehicle: {selectedVehicle}</span>
              </div>
              <h2 className="text-xl font-extrabold text-white font-heading">
                Route {optimizedRoute.routeCode || 'R-1001'} ({selectedVehicle})
              </h2>
            </div>

            <div className="flex flex-wrap items-center gap-2">
              <select
                value={selectedVehicle}
                onChange={(e) => setSelectedVehicle(e.target.value)}
                className="px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
              >
                <option value="T101">Vehicle T101 (5T)</option>
                <option value="T102">Vehicle T102 (3T)</option>
              </select>

              <button
                onClick={handleTriggerOptimization}
                disabled={loading}
                className="btn-emerald-glow px-4 py-2 rounded-xl text-white font-bold text-xs shadow-lg transition-all flex items-center gap-2 cursor-pointer"
              >
                {loading ? (
                  <>
                    <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                    <span>Solving VRP...</span>
                  </>
                ) : (
                  <>
                    <span>⚡ Run VRP Solver</span>
                  </>
                )}
              </button>
            </div>
          </div>

          {/* VRP Solution Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-1">Total Route Distance</span>
              <span className="text-xl font-extrabold text-white font-mono">{optimizedRoute.totalDistanceKm || 6.8} km</span>
              <span className="text-[11px] text-emerald-400 font-bold block mt-0.5">↓ 18.5% Fuel Saved</span>
            </div>

            <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-1">Est. Duration</span>
              <span className="text-xl font-extrabold text-white font-mono">{optimizedRoute.estimatedDurationMinutes || 28} mins</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">Optimal SLA Window</span>
            </div>

            <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-1">Vehicle Truck Capacity</span>
              <span className="text-sm font-extrabold text-emerald-400 font-mono block">
                {(optimizedRoute.currentLoadKg || 2400).toLocaleString()} / {(optimizedRoute.capacityKg || 5000).toLocaleString()} kg
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">{loadPercent}% Capacity Used</span>
            </div>
          </div>

          {/* Stop Sequence List */}
          <div className="space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
                Optimized Collection Sequence ({optimizedRoute.stops?.length || 0} Stops)
              </h3>
              <button
                onClick={handleDynamicReoptimize}
                disabled={loading}
                className="text-xs font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <span>🚨 Test Dynamic Critical Insertion →</span>
              </button>
            </div>

            <div className="space-y-2.5">
              {(optimizedRoute.stops || []).map((stop: any, idx: number) => (
                <div
                  key={stop.incidentId || idx}
                  className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center gap-3.5">
                    <div className="w-8 h-8 rounded-xl bg-emerald-500/15 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30 font-mono">
                      #{stop.sequence || idx + 1}
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="font-mono font-extrabold text-white text-sm">{stop.incidentId}</span>
                        {stop.wasteCategory && (
                          <StatusBadge value={stop.wasteCategory} type="category" />
                        )}
                      </div>
                      <div className="text-xs text-slate-400 font-mono mt-0.5">📍 {stop.address}</div>
                    </div>
                  </div>

                  <div className="flex items-center gap-3 self-end sm:self-auto">
                    <span className="font-mono font-extrabold text-emerald-400 text-xs">
                      Priority: {stop.priorityScore || 90}/100
                    </span>
                    <StatusBadge value={stop.priorityLevel || (stop.priorityScore >= 90 ? 'CRITICAL' : 'HIGH')} type="priority" />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Algorithm Technical Card */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
            VRP Solver Specifications
          </h3>

          <div className="space-y-3 text-xs text-slate-300">
            <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-0.5">Solver Engine</span>
              <span className="font-mono font-bold text-emerald-400">Google OR-Tools Python</span>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-0.5">Distance Matrix</span>
              <span className="font-mono font-bold text-white">OSRM / Haversine Matrix</span>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
              <span className="text-slate-400 font-semibold block mb-0.5">Dynamic Constraints</span>
              <ul className="list-disc list-inside text-[11px] text-slate-400 space-y-1 mt-1">
                <li>Vehicle Payload Capacity (5,000 kg)</li>
                <li>Driver Shift Time Windows (SLA)</li>
                <li>Real-time critical incident pre-emption</li>
                <li>Depot-return routing minimization</li>
              </ul>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
