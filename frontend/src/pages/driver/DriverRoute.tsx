import { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function DriverRoute() {
  const [route, setRoute] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [simulatingGPS, setSimulatingGPS] = useState(false);
  const [gpsAlert, setGpsAlert] = useState<string | null>(null);
  const [currentStepIndex, setCurrentStepIndex] = useState(0);

  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const truckMarkerRef = useRef<L.Marker | null>(null);
  const routePolylineRef = useRef<L.Polyline | null>(null);

  useEffect(() => {
    fetchActiveRoute();
  }, []);

  const fetchActiveRoute = async () => {
    setLoading(true);
    try {
      let res;
      try {
        res = await api.get('/routes/active?driverId=driver_t101');
      } catch {
        res = await api.post('/routes/optimize', { vehicleId: 'T101' });
      }
      if (res.data?.data) {
        setRoute(res.data.data);
      }
    } catch (err) {
      console.error('Could not fetch active route', err);
      // Fallback demo route
      setRoute({
        id: 'route_1001',
        routeCode: 'R-1001',
        vehicleCode: 'T101',
        driverId: 'driver_t101',
        totalDistanceKm: 6.8,
        estimatedDurationMinutes: 28,
        optimizationMethod: 'OR_TOOLS_VRP',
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
            status: 'EN_ROUTE',
            location: { type: 'Point', coordinates: [72.6014, 23.0525] },
          },
          {
            sequence: 2,
            incidentId: 'INC-1024',
            description: 'Overflowing bin spill near market',
            address: 'Market Road, Ward 1',
            priorityScore: 92,
            priorityLevel: 'CRITICAL',
            status: 'PENDING',
            location: { type: 'Point', coordinates: [72.5714, 23.0225] },
          },
          {
            sequence: 3,
            incidentId: 'INC-1025',
            description: 'Roadside dumping near station',
            address: 'Station Road, Ward 3',
            priorityScore: 84,
            priorityLevel: 'HIGH',
            status: 'PENDING',
            location: { type: 'Point', coordinates: [72.5814, 23.0325] },
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  // Initialize Map Once
  useEffect(() => {
    if (!mapContainerRef.current) return;
    if (mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView([23.0325, 72.5814], 13);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Markers & Polyline
  useEffect(() => {
    if (!mapRef.current || !route) return;

    const map = mapRef.current;
    const latLngs: [number, number][] = [];

    // Depot Start
    const depotCoords: [number, number] = [23.02, 72.56];
    latLngs.push(depotCoords);

    // Initial truck marker
    if (!truckMarkerRef.current) {
      truckMarkerRef.current = L.marker(depotCoords, {
        icon: L.divIcon({
          html: `<div style="background-color: #059669; color: white; border-radius: 8px; padding: 4px 8px; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5); white-space: nowrap;">🚛 Vehicle T101</div>`,
          className: 'truck-marker',
          iconSize: [85, 30],
          iconAnchor: [42, 15],
        }),
      }).addTo(map);
    }

    // Stops
    if (route.stops) {
      route.stops.forEach((stop: any) => {
        if (stop.location?.coordinates) {
          const [lng, lat] = stop.location.coordinates;
          latLngs.push([lat, lng]);

          let color = '#f59e0b';
          if (stop.priorityScore >= 90 || stop.priorityLevel === 'CRITICAL') color = '#f43f5e';
          if (stop.status === 'RESOLVED' || stop.status === 'COLLECTED') color = '#10b981';

          L.marker([lat, lng], {
            icon: L.divIcon({
              html: `
                <div style="background-color: ${color}; color: white; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; font-weight: bold; font-size: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
                  ${stop.sequence}
                </div>
              `,
              className: 'stop-marker',
              iconSize: [28, 28],
              iconAnchor: [14, 14],
            }),
          }).addTo(map).bindPopup(`
            <div style="font-family: sans-serif; font-size: 12px;">
              <strong>Stop #${stop.sequence}: ${stop.incidentId}</strong><br/>
              <small>📍 ${stop.address}</small><br/>
              <span style="color: ${color}; font-weight: bold;">Priority Score: ${stop.priorityScore}/100</span>
            </div>
          `);
        }
      });
    }

    if (routePolylineRef.current) {
      routePolylineRef.current.remove();
    }

    if (latLngs.length > 1) {
      routePolylineRef.current = L.polyline(latLngs, {
        color: '#10b981',
        weight: 4,
        dashArray: '8, 8',
      }).addTo(map);

      map.fitBounds(latLngs, { padding: [40, 40] });
    }
  }, [route]);

  const handleSimulateGPS = async () => {
    setSimulatingGPS(true);
    const stops = route?.stops || [];
    const nextIdx = (currentStepIndex + 1) % (stops.length + 1);
    setCurrentStepIndex(nextIdx);

    let targetCoords: [number, number];
    let stopName = '';

    if (nextIdx === 0) {
      targetCoords = [23.02, 72.56];
      stopName = 'Central Waste Depot';
    } else {
      const stop = stops[nextIdx - 1];
      targetCoords = stop?.location?.coordinates ? [stop.location.coordinates[1], stop.location.coordinates[0]] : [23.0525, 72.6014];
      stopName = `Stop #${stop?.sequence || nextIdx} (${stop?.address || 'Incident Location'})`;
    }

    if (truckMarkerRef.current && mapRef.current) {
      truckMarkerRef.current.setLatLng(targetCoords);
      mapRef.current.panTo(targetCoords, { animate: true, duration: 1 });
    }

    try {
      await api.post('/vehicles/veh_1/location', {
        longitude: targetCoords[1],
        latitude: targetCoords[0],
      });
      setGpsAlert(`📍 Vehicle T101 advanced to ${stopName}!`);
    } catch {
      setGpsAlert(`📍 Vehicle T101 advanced to ${stopName} (Demo mode)!`);
    } finally {
      setSimulatingGPS(false);
      setTimeout(() => setGpsAlert(null), 3500);
    }
  };

  const stops = route?.stops || [];
  const activeStop = stops[0] || null;

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Assigned Collection Route"
        subtitle="Google OR-Tools VRP optimized collection sequence — fuel-efficient navigation & live vehicle capacity tracking"
      />

      {gpsAlert && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{gpsAlert}</span>
        </div>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Route Map */}
        <div className="lg:col-span-2 glass-panel p-4 rounded-2xl border border-slate-800 space-y-4 shadow-xl relative">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                🗺️ Live Navigation (Truck {route?.vehicleCode || 'T101'})
              </span>
              {loading && <span className="text-xs text-slate-500 font-bold ml-2">Loading route path...</span>}
            </div>

            <button
              onClick={handleSimulateGPS}
              disabled={simulatingGPS}
              className="btn-emerald-glow px-4 py-2 rounded-xl text-white text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer shadow-md"
            >
              {simulatingGPS ? (
                <>
                  <span className="w-3 h-3 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  <span>Updating GPS...</span>
                </>
              ) : (
                <>
                  <span>🛰️ Advance Truck to Next Stop</span>
                </>
              )}
            </button>
          </div>

          <div
            ref={mapContainerRef}
            id="driver-route-map"
            className="w-full h-[450px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"
          ></div>

          {/* Turn-by-Turn Guidance */}
          <div className="p-4 rounded-xl bg-[#030712]/90 border border-slate-800 flex items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <span className="text-2xl">🧭</span>
              <div>
                <span className="text-[11px] text-emerald-400 font-extrabold uppercase tracking-wider block">
                  Next Turn Guidance
                </span>
                <span className="text-xs font-bold text-white">
                  Head North-East on Market Ring Road toward Ward 7 Main Gate (ETA: 8 mins)
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-extrabold text-emerald-400 whitespace-nowrap bg-emerald-500/10 px-2.5 py-1 rounded-lg border border-emerald-500/30">
              1.2 km
            </span>
          </div>
        </div>

        {/* Route Summary & Stop Sequence */}
        <div className="space-y-4">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-400 font-bold">Active Route</span>
                <div className="text-xl font-extrabold text-emerald-400 font-heading">
                  {route?.routeCode || 'R-1001'}
                </div>
              </div>
              <span className="demo-badge text-[10px]">OR-TOOLS VRP</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                <span className="text-slate-400 font-bold block mb-0.5">Total Distance</span>
                <span className="text-sm font-extrabold text-white font-mono">{route?.totalDistanceKm || 6.8} km</span>
              </div>
              <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                <span className="text-slate-400 font-bold block mb-0.5">Est. Duration</span>
                <span className="text-sm font-extrabold text-white font-mono">{route?.estimatedDurationMinutes || 28} mins</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-300 font-bold">
                <span>Truck Payload</span>
                <span className="font-mono text-emerald-400">
                  {(route?.currentLoadKg || 2400).toLocaleString()} / {(route?.capacityKg || 5000).toLocaleString()} kg (48%)
                </span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: '48%' }}></div>
              </div>
            </div>

            <Link
              to="/driver/stops"
              className="btn-emerald-glow w-full py-3 rounded-xl text-white font-bold text-xs shadow-md transition-all text-center block"
            >
              Open Stop Sequence Checklist →
            </Link>
          </div>

          {/* Active Target Stop Card */}
          {activeStop && (
            <div className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-400 uppercase tracking-wider">
                  🚨 ACTIVE TARGET STOP (#1)
                </span>
                <StatusBadge value={activeStop.priorityLevel || 'CRITICAL'} type="priority" />
              </div>

              <div className="text-base font-extrabold text-white">{activeStop.incidentId}</div>
              <div className="text-xs text-slate-300 font-medium">📍 {activeStop.address}</div>

              <Link
                to={`/driver/incident/${activeStop.incidentId}`}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all text-center block shadow-md shadow-rose-950 cursor-pointer"
              >
                Start Collection & Upload Photos →
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
