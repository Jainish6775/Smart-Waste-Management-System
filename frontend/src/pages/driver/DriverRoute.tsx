import { useEffect, useState } from 'react';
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

  useEffect(() => {
    fetchActiveRoute();
  }, []);

  const fetchActiveRoute = async () => {
    setLoading(true);
    try {
      const response = await api.post('/routes/optimize', { vehicleId: 'T101' });
      setRoute(response.data?.data || null);
    } catch (err) {
      console.error('Could not fetch active route', err);
      // Fallback demo route
      setRoute({
        routeCode: 'R-5116',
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
            description: 'Severe waste burning & roadside dumping',
            address: 'Ward 7 Main Gate, Market Square',
            priorityScore: 96,
            priorityLevel: 'CRITICAL',
            status: 'PENDING',
            location: { type: 'Point', coordinates: [72.5814, 23.0325] },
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
            location: { type: 'Point', coordinates: [72.5914, 23.0425] },
          },
        ],
      });
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading || !route) return;

    const mapContainer = document.getElementById('driver-route-map');
    if (!mapContainer) return;

    const existingMap = (mapContainer as any)._leaflet_id;
    if (existingMap) return;

    const map = L.map('driver-route-map').setView([23.0325, 72.5814], 13);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const latLngs: L.LatLngExpression[] = [];

    // Depot / Vehicle location
    const depotCoords: [number, number] = [23.0200, 72.5700];
    latLngs.push(depotCoords);

    L.marker(depotCoords, {
      icon: L.divIcon({
        html: `<div style="background-color: #059669; color: white; border-radius: 8px; padding: 4px 8px; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);">🚛 Vehicle T101</div>`,
        className: 'truck-marker',
        iconSize: [85, 30],
        iconAnchor: [42, 15],
      }),
    }).addTo(map).bindPopup('<strong>Vehicle T101</strong><br/>Capacity: 2400/5000 kg');

    // Route stops
    if (route.stops) {
      route.stops.forEach((stop: any) => {
        if (stop.location && stop.location.coordinates) {
          const [lng, lat] = stop.location.coordinates;
          latLngs.push([lat, lng]);

          let color = '#f59e0b';
          if (stop.priorityScore >= 90 || stop.priorityLevel === 'CRITICAL') color = '#f43f5e';

          const markerHtml = `
            <div style="background-color: ${color}; color: white; width: 26px; height: 26px; border-radius: 50%; border: 3px solid white; font-weight: bold; font-size: 12px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
              ${stop.sequence}
            </div>
          `;

          L.marker([lat, lng], {
            icon: L.divIcon({
              html: markerHtml,
              className: 'stop-marker',
              iconSize: [26, 26],
              iconAnchor: [13, 13],
            }),
          }).addTo(map).bindPopup(`
            <div style="font-family: sans-serif;">
              <strong>Stop #${stop.sequence}: ${stop.incidentId}</strong><br/>
              <small>${stop.address}</small><br/>
              <span style="color: ${color}; font-weight: bold;">Priority Score: ${stop.priorityScore}/100</span>
            </div>
          `);
        }
      });
    }

    // Polyline connecting stops
    if (latLngs.length > 1) {
      L.polyline(latLngs, {
        color: '#10b981',
        weight: 4,
        dashArray: '8, 8',
      }).addTo(map);
    }

    return () => {
      map.remove();
    };
  }, [loading, route]);

  const handleSimulateGPS = () => {
    setSimulatingGPS(true);
    setTimeout(() => {
      setSimulatingGPS(false);
    }, 2500);
  };

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Assigned Collection Route"
        subtitle="Google OR-Tools VRP optimized collection sequence — fuel-efficient navigation & live vehicle capacity tracking"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Route Map */}
        <div className="lg:col-span-2 glass-panel p-4 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                🗺️ Live Route Navigation (Vehicle T101)
              </span>
            </div>

            <button
              onClick={handleSimulateGPS}
              disabled={simulatingGPS}
              className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all flex items-center gap-1.5 cursor-pointer"
            >
              {simulatingGPS ? (
                <>
                  <span className="w-3 h-3 rounded-full border-2 border-emerald-400 border-t-transparent animate-spin"></span>
                  <span>Simulating GPS...</span>
                </>
              ) : (
                <>
                  <span>🛰️ Simulate Vehicle GPS Movement</span>
                </>
              )}
            </button>
          </div>

          <div id="driver-route-map" className="w-full h-[420px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"></div>
        </div>

        {/* Route Summary & Stop Sequence */}
        <div className="space-y-4">
          <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div>
                <span className="text-xs text-slate-400 font-bold">Active Route</span>
                <div className="text-xl font-extrabold text-emerald-400 font-heading">
                  {route?.routeCode || 'R-5116'}
                </div>
              </div>
              <span className="demo-badge text-[10px]">OR-TOOLS VRP</span>
            </div>

            <div className="grid grid-cols-2 gap-3 text-xs">
              <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                <span className="text-slate-400 font-bold block mb-0.5">Est. Distance</span>
                <span className="text-sm font-extrabold text-white font-mono">{route?.totalDistanceKm || 6.8} km</span>
              </div>
              <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                <span className="text-slate-400 font-bold block mb-0.5">Est. Duration</span>
                <span className="text-sm font-extrabold text-white font-mono">{route?.estimatedDurationMinutes || 28} mins</span>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800 text-xs space-y-1.5">
              <div className="flex justify-between text-slate-300 font-bold">
                <span>Vehicle Load Capacity</span>
                <span className="font-mono text-emerald-400">2,400 / 5,000 kg (48%)</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full" style={{ width: '48%' }}></div>
              </div>
            </div>

            <Link
              to="/driver/stops"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all text-center block"
            >
              Open Stop Sequence Checklist →
            </Link>
          </div>

          {/* Next Stop Card */}
          {route?.stops && route.stops.length > 0 && (
            <div className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-3 shadow-xl">
              <div className="flex items-center justify-between">
                <span className="text-xs font-extrabold text-rose-400 uppercase tracking-wider">
                  🚨 NEXT PRIORITY STOP (#1)
                </span>
                <StatusBadge value={route.stops[0].priorityLevel || 'CRITICAL'} type="priority" />
              </div>

              <div className="text-base font-extrabold text-white">{route.stops[0].incidentId}</div>
              <div className="text-xs text-slate-300 font-medium">📍 {route.stops[0].address}</div>

              <Link
                to={`/driver/incident/${route.stops[0].incidentId}`}
                className="w-full py-2.5 rounded-xl bg-rose-600 hover:bg-rose-500 text-white font-bold text-xs transition-all text-center block shadow-md shadow-rose-950"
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
