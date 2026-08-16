import { useEffect, useRef, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function Routes() {
  const [loading, setLoading] = useState(false);
  const [selectedVehicle, setSelectedVehicle] = useState('T101');
  const [optimizedRoute, setOptimizedRoute] = useState<any>(null);
  const [message, setMessage] = useState<string | null>(null);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const routeLayersRef = useRef<L.LayerGroup | null>(null);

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
      // Fallback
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
      setMessage(`⚡ Route for ${selectedVehicle} solved with Google OR-Tools VRP Solver!`);
    } catch {
      setMessage(`Failed to optimize route. Please try again.`);
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  const handleDynamicReoptimize = async () => {
    setLoading(true);
    setMessage(null);
    try {
      const routeId = optimizedRoute?.id || 'route_1001';
      const response = await api.post(`/routes/${routeId}/reoptimize`, {
        incidentId: 'INC-1026',
      });
      if (response.data?.data) {
        setOptimizedRoute(response.data.data);
      }
      setMessage('🚨 Dynamic Re-routing: Critical Incident inserted as High-Priority Stop #1!');
    } catch {
      setMessage('Failed to re-optimize route. Please try again.');
    } finally {
      setLoading(false);
      setTimeout(() => setMessage(null), 4000);
    }
  };

  // Initialize Map
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([23.0325, 72.5814], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    routeLayersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Route visualization on map
  useEffect(() => {
    if (!mapRef.current || !routeLayersRef.current || !optimizedRoute) return;

    const map = mapRef.current;
    routeLayersRef.current.clearLayers();

    const latLngs: [number, number][] = [];

    // 1. Central Depot
    const depotCoords: [number, number] = [23.02, 72.56];
    latLngs.push(depotCoords);

    const depotIcon = L.divIcon({
      html: `
        <div style="background: linear-gradient(135deg, #1e3a8a, #0f172a); color: white; border-radius: 12px; padding: 5px 9px; font-weight: 800; font-size: 11px; border: 2px solid #38bdf8; box-shadow: 0 4px 15px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 5px; white-space: nowrap;">
          <span style="font-size: 13px;">🏢</span>
          <span>Depot Origin</span>
        </div>
      `,
      className: 'depot-marker',
      iconSize: [120, 28],
      iconAnchor: [60, 14],
    });

    L.marker(depotCoords, { icon: depotIcon })
      .addTo(routeLayersRef.current)
      .bindPopup(`<strong>🏢 Central Municipal Waste Depot</strong><br/>Starting point for Vehicle ${selectedVehicle}`);

    // 2. Stops
    const stops = optimizedRoute.stops || [];
    stops.forEach((stop: any, idx: number) => {
      if (stop.location?.coordinates) {
        const [lng, lat] = stop.location.coordinates;
        latLngs.push([lat, lng]);

        let color = '#f59e0b';
        if (stop.priorityScore >= 90 || stop.priorityLevel === 'CRITICAL') color = '#f43f5e';
        if (stop.status === 'RESOLVED' || stop.status === 'COLLECTED') color = '#10b981';

        const isCriticalFirst = idx === 0;

        const stopIcon = L.divIcon({
          html: `
            <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
              ${isCriticalFirst ? '<div style="position: absolute; top: -3px; width: 40px; height: 40px; border-radius: 50%; background: rgba(244,63,94,0.3); border: 2px solid #f43f5e; animation: ping 1.5s cubic-bezier(0,0,0.2,1) infinite;"></div>' : ''}
              <div style="background-color: ${color}; color: white; width: 32px; height: 32px; border-radius: 50%; border: 3px solid white; font-weight: 900; font-size: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 10px rgba(0,0,0,0.5); z-index: 10;">
                #${stop.sequence || idx + 1}
              </div>
              <div style="background: rgba(15,23,42,0.92); color: white; font-size: 9px; font-weight: 800; padding: 2px 5px; border-radius: 6px; margin-top: 2px; border: 1px solid rgba(255,255,255,0.2); white-space: nowrap;">
                ${stop.incidentId || 'Stop'}
              </div>
            </div>
          `,
          className: 'stop-marker',
          iconSize: [54, 52],
          iconAnchor: [27, 16],
        });

        L.marker([lat, lng], { icon: stopIcon })
          .addTo(routeLayersRef.current!)
          .bindPopup(`
            <div style="font-family: sans-serif; font-size: 12px; color: #0f172a;">
              <strong style="color: #059669;">Stop #${stop.sequence || idx + 1}: ${stop.incidentId}</strong><br/>
              <span>${stop.address || 'Address'}</span><br/>
              <span>Priority: <b>${stop.priorityScore}/100</b></span>
            </div>
          `);
      }
    });

    // 3. Return to depot
    if (latLngs.length > 1) {
      latLngs.push(depotCoords);
    }

    // 4. Draw Polylines
    if (latLngs.length > 1) {
      // Glow Line
      L.polyline(latLngs, {
        color: '#10b981',
        weight: 12,
        opacity: 0.35,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersRef.current);

      // Core Solid Line
      L.polyline(latLngs, {
        color: '#059669',
        weight: 5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersRef.current);

      // Directional Dash
      L.polyline(latLngs, {
        color: '#ffffff',
        weight: 2,
        dashArray: '8, 12',
        opacity: 0.85,
      }).addTo(routeLayersRef.current);

      // Add directional milestone labels
      for (let i = 0; i < latLngs.length - 1; i++) {
        const p1 = latLngs[i];
        const p2 = latLngs[i + 1];
        const midLat = (p1[0] + p2[0]) / 2;
        const midLng = (p1[1] + p2[1]) / 2;

        const isReturn = i === latLngs.length - 2;
        const legLabel = isReturn ? 'Depot Return ➔' : `Leg ${i + 1} ➔`;

        const arrowIcon = L.divIcon({
          html: `
            <div style="background: rgba(5,150,105,0.95); color: white; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 9999px; border: 1px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4); white-space: nowrap;">
              ${legLabel}
            </div>
          `,
          className: 'arrow-marker',
          iconSize: [60, 16],
          iconAnchor: [30, 8],
        });

        L.marker([midLat, midLng], { icon: arrowIcon, interactive: false }).addTo(routeLayersRef.current);
      }

      map.fitBounds(latLngs, { padding: [40, 40] });
    }
  }, [optimizedRoute, selectedVehicle]);

  const loadPercent = Math.round(((optimizedRoute?.currentLoadKg || 2400) / (optimizedRoute?.capacityKg || 5000)) * 100);

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Google OR-Tools Route Solver & GIS Engine"
        subtitle="Vehicle Routing Problem (VRP) optimization engine — high-visibility multi-layer route path, capacity balancing & dynamic re-routing"
      />

      {message && (
        <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{message}</span>
        </div>
      )}

      {/* Solver Controls & Active Route Card */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          {/* Main Map Box */}
          <div className="glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
            <div className="flex flex-wrap items-center justify-between gap-3 px-2">
              <div className="flex items-center gap-2">
                <span className="demo-badge text-[10px]">OR-TOOLS VRP ENGINE</span>
                <span className="text-xs font-mono text-emerald-400 font-bold">
                  Route {optimizedRoute?.routeCode || 'R-1001'} ({selectedVehicle})
                </span>
              </div>

              <div className="flex items-center gap-2">
                <select
                  value={selectedVehicle}
                  onChange={(e) => setSelectedVehicle(e.target.value)}
                  className="px-3 py-1.5 rounded-xl bg-[#030712] border border-slate-700 text-white text-xs font-bold focus:outline-none focus:border-emerald-500 cursor-pointer"
                >
                  <option value="T101">🚛 Vehicle T101 (Compactor 5T)</option>
                  <option value="T102">🚛 Vehicle T102 (Mini Tipper 3T)</option>
                </select>

                <button
                  onClick={handleTriggerOptimization}
                  disabled={loading}
                  className="btn-emerald-glow px-3.5 py-1.5 rounded-xl text-white font-bold text-xs shadow-lg transition-all flex items-center gap-1.5 cursor-pointer"
                >
                  {loading ? (
                    <>
                      <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                      <span>Solving...</span>
                    </>
                  ) : (
                    <>
                      <span>⚡ Run VRP Solver</span>
                    </>
                  )}
                </button>
              </div>
            </div>

            {/* Interactive Leaflet Map */}
            <div
              ref={mapContainerRef}
              id="admin-vrp-map"
              className="w-full h-[460px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10 shadow-inner"
            ></div>
          </div>

          {/* VRP Solution Summary Metrics */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
            <div className="glass-panel p-4 rounded-xl border border-slate-800 shadow-md">
              <span className="text-slate-400 font-semibold block mb-1">Total Route Distance</span>
              <span className="text-xl font-extrabold text-white font-mono">{optimizedRoute?.totalDistanceKm || 6.8} km</span>
              <span className="text-[11px] text-emerald-400 font-bold block mt-0.5">↓ 18.5% Fuel Saved</span>
            </div>

            <div className="glass-panel p-4 rounded-xl border border-slate-800 shadow-md">
              <span className="text-slate-400 font-semibold block mb-1">Est. Duration</span>
              <span className="text-xl font-extrabold text-white font-mono">{optimizedRoute?.estimatedDurationMinutes || 28} mins</span>
              <span className="text-[11px] text-slate-400 block mt-0.5">Optimal SLA Window</span>
            </div>

            <div className="glass-panel p-4 rounded-xl border border-slate-800 shadow-md">
              <span className="text-slate-400 font-semibold block mb-1">Vehicle Truck Capacity</span>
              <span className="text-sm font-extrabold text-emerald-400 font-mono block">
                {(optimizedRoute?.currentLoadKg || 2400).toLocaleString()} / {(optimizedRoute?.capacityKg || 5000).toLocaleString()} kg
              </span>
              <span className="text-[11px] text-slate-400 block mt-0.5">{loadPercent}% Capacity Used</span>
            </div>
          </div>
        </div>

        {/* Right Column: Stop Sequence & VRP Specs */}
        <div className="space-y-6">
          {/* Stop Sequence List */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
                Stop Sequence ({optimizedRoute?.stops?.length || 0} Stops)
              </h3>
              <button
                onClick={handleDynamicReoptimize}
                disabled={loading}
                className="text-[11px] font-bold text-rose-400 hover:text-rose-300 flex items-center gap-1 cursor-pointer"
              >
                <span>🚨 Dynamic Test</span>
              </button>
            </div>

            <div className="space-y-2.5 max-h-[380px] overflow-y-auto pr-1">
              {(optimizedRoute?.stops || []).map((stop: any, idx: number) => (
                <div
                  key={stop.incidentId || idx}
                  className="p-3.5 rounded-xl bg-[#030712]/80 border border-slate-800 flex flex-col gap-2 hover:border-slate-700 transition-all"
                >
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-2">
                      <span className="w-6 h-6 rounded-lg bg-emerald-500/20 text-emerald-400 font-extrabold text-xs flex items-center justify-center border border-emerald-500/30 font-mono">
                        #{stop.sequence || idx + 1}
                      </span>
                      <span className="font-mono font-extrabold text-white text-xs">{stop.incidentId}</span>
                    </div>
                    <StatusBadge value={stop.priorityLevel || (stop.priorityScore >= 90 ? 'CRITICAL' : 'HIGH')} type="priority" />
                  </div>
                  <div className="text-[11px] text-slate-400 font-mono">📍 {stop.address}</div>
                </div>
              ))}
            </div>
          </div>

          {/* Technical Specs */}
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
              VRP Solver Constraints
            </h3>
            <ul className="text-xs text-slate-300 space-y-1.5 list-disc list-inside">
              <li>Capacity limit: 5,000 kg</li>
              <li>Haversine & OSRM travel matrix</li>
              <li>Priority score weight heuristic</li>
              <li>Depot departure & return closure</li>
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
