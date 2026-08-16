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
  const routeLayersRef = useRef<L.LayerGroup | null>(null);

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

    routeLayersRef.current = L.layerGroup().addTo(map);
    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Markers, Directional Polylines & Step Indicators
  useEffect(() => {
    if (!mapRef.current || !route) return;

    const map = mapRef.current;
    if (!routeLayersRef.current) return;

    routeLayersRef.current.clearLayers();

    const latLngs: [number, number][] = [];

    // 1. Central Depot (Origin & Return)
    const depotCoords: [number, number] = [23.02, 72.56];
    latLngs.push(depotCoords);

    const depotIcon = L.divIcon({
      html: `
        <div style="background: linear-gradient(135deg, #1e3a8a, #0f172a); color: white; border-radius: 12px; padding: 6px 10px; font-weight: 800; font-size: 11px; border: 2px solid #38bdf8; box-shadow: 0 4px 15px rgba(0,0,0,0.6); display: flex; align-items: center; gap: 6px; white-space: nowrap;">
          <span style="font-size: 14px;">🏢</span>
          <span>Depot (Start/End)</span>
        </div>
      `,
      className: 'depot-marker',
      iconSize: [140, 32],
      iconAnchor: [70, 16],
    });

    L.marker(depotCoords, { icon: depotIcon })
      .addTo(routeLayersRef.current)
      .bindPopup(`
        <div style="font-family: sans-serif; font-size: 12px; color: #0f172a;">
          <strong style="color: #0284c7;">🏢 Central Municipal Waste Depot</strong><br/>
          <span>Fleet Departure & Weighbridge Return Point</span>
        </div>
      `);

    // 2. Initial truck marker
    if (!truckMarkerRef.current) {
      const truckIcon = L.divIcon({
        html: `
          <div style="background: linear-gradient(135deg, #059669, #047857); color: white; border-radius: 10px; padding: 5px 9px; font-weight: 800; font-size: 11px; border: 2px solid #34d399; box-shadow: 0 0 15px rgba(16,185,129,0.7); display: flex; align-items: center; gap: 4px; white-space: nowrap;">
            <span style="font-size: 13px;">🚛</span>
            <span>Vehicle ${route.vehicleCode || 'T101'}</span>
          </div>
        `,
        className: 'truck-marker',
        iconSize: [110, 30],
        iconAnchor: [55, 15],
      });

      truckMarkerRef.current = L.marker(depotCoords, { icon: truckIcon, zIndexOffset: 1000 }).addTo(map);
    }

    // 3. Stops
    const stops = route.stops || [];
    stops.forEach((stop: any, idx: number) => {
      if (stop.location?.coordinates) {
        const [lng, lat] = stop.location.coordinates;
        latLngs.push([lat, lng]);

        let color = '#f59e0b'; // amber
        if (stop.priorityScore >= 90 || stop.priorityLevel === 'CRITICAL') color = '#f43f5e'; // rose
        if (stop.status === 'RESOLVED' || stop.status === 'COLLECTED') color = '#10b981'; // emerald

        const isNextTarget = idx === 0 && stop.status !== 'RESOLVED';

        const stopIcon = L.divIcon({
          html: `
            <div style="position: relative; display: flex; flex-direction: column; align-items: center;">
              ${isNextTarget ? '<div style="position: absolute; top: -4px; width: 44px; height: 44px; border-radius: 50%; background: rgba(244,63,94,0.3); border: 2px solid #f43f5e; animation: ping 1.5s cubic-bezier(0, 0, 0.2, 1) infinite;"></div>' : ''}
              <div style="background-color: ${color}; color: white; width: 34px; height: 34px; border-radius: 50%; border: 3px solid white; font-weight: 900; font-size: 13px; display: flex; align-items: center; justify-content: center; box-shadow: 0 4px 12px rgba(0,0,0,0.5); z-index: 10;">
                #${stop.sequence || idx + 1}
              </div>
              <div style="background: rgba(15,23,42,0.92); color: white; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 6px; margin-top: 3px; border: 1px solid rgba(255,255,255,0.2); white-space: nowrap; box-shadow: 0 2px 6px rgba(0,0,0,0.4);">
                ${stop.incidentId || 'Stop'}
              </div>
            </div>
          `,
          className: 'stop-marker',
          iconSize: [60, 56],
          iconAnchor: [30, 17],
        });

        L.marker([lat, lng], { icon: stopIcon, zIndexOffset: isNextTarget ? 900 : 500 })
          .addTo(routeLayersRef.current!)
          .bindPopup(`
            <div style="font-family: sans-serif; font-size: 12px; color: #0f172a; min-width: 170px;">
              <strong style="color: #059669; font-size: 13px;">Stop #${stop.sequence || idx + 1}: ${stop.incidentId}</strong><br/>
              <strong>${stop.description || 'Collection Point'}</strong><br/>
              <small style="color: #64748b;">📍 ${stop.address || 'Address'}</small><br/>
              <div style="margin-top: 4px; padding-top: 4px; border-top: 1px solid #e2e8f0; display: flex; justify-content: space-between;">
                <span>Priority: <b style="color: ${color};">${stop.priorityScore}/100</b></span>
                <span style="font-weight: bold; color: ${color};">${stop.status || 'PENDING'}</span>
              </div>
            </div>
          `);
      }
    });

    // 4. Return to Depot leg for round-trip completion
    if (latLngs.length > 1) {
      latLngs.push(depotCoords);
    }

    // 5. Draw Multi-Layer High-Visibility Route Line
    if (latLngs.length > 1) {
      // Layer 1: Wide Outer Glow
      L.polyline(latLngs, {
        color: '#10b981',
        weight: 12,
        opacity: 0.35,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersRef.current);

      // Layer 2: High-Visibility Solid Core
      L.polyline(latLngs, {
        color: '#059669',
        weight: 5,
        opacity: 0.95,
        lineCap: 'round',
        lineJoin: 'round',
      }).addTo(routeLayersRef.current);

      // Layer 3: Dashed Directional Overlay
      L.polyline(latLngs, {
        color: '#ffffff',
        weight: 2,
        dashArray: '8, 12',
        opacity: 0.85,
      }).addTo(routeLayersRef.current);

      // Add Directional Midpoint Arrows/Milestones between points
      for (let i = 0; i < latLngs.length - 1; i++) {
        const p1 = latLngs[i];
        const p2 = latLngs[i + 1];
        const midLat = (p1[0] + p2[0]) / 2;
        const midLng = (p1[1] + p2[1]) / 2;

        const isReturn = i === latLngs.length - 2;
        const legLabel = isReturn ? 'Return ➔' : `Leg ${i + 1} ➔`;

        const arrowIcon = L.divIcon({
          html: `
            <div style="background: rgba(5,150,105,0.9); color: white; font-size: 9px; font-weight: 800; padding: 2px 6px; border-radius: 9999px; border: 1px solid white; box-shadow: 0 2px 6px rgba(0,0,0,0.4); white-space: nowrap;">
              ${legLabel}
            </div>
          `,
          className: 'arrow-marker',
          iconSize: [50, 16],
          iconAnchor: [25, 8],
        });

        L.marker([midLat, midLng], { icon: arrowIcon, interactive: false }).addTo(routeLayersRef.current);
      }

      map.fitBounds(latLngs, { padding: [50, 50] });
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
      const vCode = route?.vehicleCode || 'T101';
      await api.post(`/vehicles/${vCode}/location`, {
        longitude: targetCoords[1],
        latitude: targetCoords[0],
      });
      setGpsAlert(`📍 Vehicle ${vCode} advanced to ${stopName}!`);
    } catch {
      setGpsAlert(`Failed to update GPS position.`);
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
        subtitle="Google OR-Tools VRP optimized collection sequence — high-visibility multi-layer route path with turn milestones"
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
              {loading && (
                <span className="text-[11px] text-emerald-400 font-bold animate-pulse ml-2">
                  Calculating VRP path...
                </span>
              )}
            </div>

            {/* Route Legend */}
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-sky-400">🏢 Depot</span>
              <span className="flex items-center gap-1 text-rose-400">● Critical (#1)</span>
              <span className="flex items-center gap-1 text-emerald-400">══ Route Flow</span>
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
            className="w-full h-[470px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10 shadow-inner"
          ></div>

          {/* Turn-by-Turn Guidance */}
          <div className="p-4 rounded-xl bg-[#030712]/90 border border-slate-800 flex items-center justify-between gap-4 shadow-md">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 flex items-center justify-center text-xl border border-emerald-500/30 font-bold">
                🧭
              </div>
              <div>
                <span className="text-[11px] text-emerald-400 font-extrabold uppercase tracking-wider block">
                  Next Turn Guidance
                </span>
                <span className="text-xs font-bold text-white">
                  Head North-East from Central Depot toward Stop #1 ({activeStop?.address || 'Market Road'})
                </span>
              </div>
            </div>
            <span className="font-mono text-xs font-extrabold text-emerald-400 whitespace-nowrap bg-emerald-500/10 px-3 py-1.5 rounded-lg border border-emerald-500/30">
              1.2 km • 4 mins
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
            <div className="glass-panel p-5 rounded-2xl border border-rose-500/30 bg-rose-950/20 space-y-3 shadow-xl animate-fade-in">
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
