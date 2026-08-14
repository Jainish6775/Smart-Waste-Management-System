import { useEffect, useRef, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint, Vehicle, HotspotPrediction } from '../../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function AdminMap() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [hotspots, setHotspots] = useState<HotspotPrediction[]>([]);
  const [loading, setLoading] = useState(true);

  // Layer Toggles
  const [showIncidents, setShowIncidents] = useState(true);
  const [showVehicles, setShowVehicles] = useState(true);
  const [showHotspots, setShowHotspots] = useState(true);

  // Quick Dispatch Modal State
  const [selectedIncident, setSelectedIncident] = useState<Complaint | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState('T101');
  const [dispatchLoading, setDispatchLoading] = useState(false);
  const [dispatchSuccess, setDispatchSuccess] = useState<string | null>(null);

  // Leaflet Refs
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const incidentLayerRef = useRef<L.LayerGroup | null>(null);
  const vehicleLayerRef = useRef<L.LayerGroup | null>(null);
  const hotspotLayerRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    fetchMapData();
  }, []);

  const fetchMapData = async () => {
    setLoading(true);
    try {
      const [incRes, vehRes, hotRes] = await Promise.all([
        api.get('/incidents').catch(() => null),
        api.get('/vehicles').catch(() => null),
        api.get('/hotspots').catch(() => null),
      ]);

      const incList = incRes?.data?.data?.content || incRes?.data?.data || [];
      const vehList = vehRes?.data?.data || [];
      const hotList = hotRes?.data?.data || [];

      setIncidents(
        incList.length > 0
          ? incList
          : [
              {
                id: '1',
                incidentId: 'INC-1026',
                userId: 'c1',
                description: 'Waste burning & roadside dumping',
                wasteCategory: 'WASTE_BURNING',
                wasteType: 'waste_burning',
                severity: 'CRITICAL',
                overflowLevel: 0.94,
                priorityScore: 96,
                priorityLevel: 'CRITICAL',
                location: { type: 'Point', coordinates: [72.6014, 23.0525] },
                address: 'Ward 7 Main Gate, Market Square',
                imageUrl: '/uploads/placeholder.jpg',
                status: 'REPORTED',
                createdAt: new Date().toISOString(),
              },
              {
                id: '2',
                incidentId: 'INC-1024',
                userId: 'c2',
                description: 'Overflowing bin near market',
                wasteCategory: 'OVERFLOWING_BIN',
                wasteType: 'overflowing_bin',
                severity: 'HIGH',
                overflowLevel: 0.88,
                priorityScore: 92,
                priorityLevel: 'CRITICAL',
                location: { type: 'Point', coordinates: [72.5714, 23.0225] },
                address: 'Market Road, Ward 1',
                imageUrl: '/uploads/placeholder.jpg',
                status: 'ASSIGNED',
                assignedVehicleId: 'T101',
                createdAt: new Date().toISOString(),
              },
              {
                id: '3',
                incidentId: 'INC-1025',
                userId: 'c3',
                description: 'Roadside dumping near station',
                wasteCategory: 'ROADSIDE_DUMPING',
                wasteType: 'roadside_dumping',
                severity: 'HIGH',
                overflowLevel: 0.74,
                priorityScore: 84,
                priorityLevel: 'HIGH',
                location: { type: 'Point', coordinates: [72.5814, 23.0325] },
                address: 'Station Road, Ward 3',
                imageUrl: '/uploads/placeholder.jpg',
                status: 'ASSIGNED',
                assignedVehicleId: 'T102',
                createdAt: new Date().toISOString(),
              },
            ]
      );

      setVehicles(
        vehList.length > 0
          ? vehList
          : [
              {
                id: 'veh_1',
                vehicleCode: 'T101',
                registrationNumber: 'GJ-01-WW-1001',
                type: 'Compactor Truck (5T)',
                capacity: 5000,
                currentLoad: 2400,
                currentLocation: { type: 'Point', coordinates: [72.57, 23.02] },
                depotLocation: { type: 'Point', coordinates: [72.56, 23.01] },
                status: 'EN_ROUTE',
                driverId: 'driver@nirvana.demo',
                activeRouteId: 'R-1001',
                lastLocationUpdate: new Date().toISOString(),
                isSimulated: true,
              },
              {
                id: 'veh_2',
                vehicleCode: 'T102',
                registrationNumber: 'GJ-01-WW-1002',
                type: 'Mini Tipper (3T)',
                capacity: 3000,
                currentLoad: 1100,
                currentLocation: { type: 'Point', coordinates: [72.59, 23.04] },
                depotLocation: { type: 'Point', coordinates: [72.56, 23.01] },
                status: 'COLLECTING',
                driverId: 'driver2@nirvana.demo',
                activeRouteId: 'R-1002',
                lastLocationUpdate: new Date().toISOString(),
                isSimulated: true,
              },
            ]
      );

      setHotspots(
        hotList.length > 0
          ? hotList
          : [
              {
                id: 'hot_1',
                zoneId: 'Ward 7',
                location: { type: 'Point', coordinates: [72.6014, 23.0525] },
                riskScore: 94,
                probability: 0.94,
                forecastWindow: 'Next 12 Hours',
                model: 'XGBoost-Hotspot-V2',
                modelVersion: '2.1',
                features: {},
                isDemo: true,
                predictionTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 43200000).toISOString(),
              },
              {
                id: 'hot_2',
                zoneId: 'Ward 1',
                location: { type: 'Point', coordinates: [72.5714, 23.0225] },
                riskScore: 88,
                probability: 0.88,
                forecastWindow: 'Next 12 Hours',
                model: 'XGBoost-Hotspot-V2',
                modelVersion: '2.1',
                features: {},
                isDemo: true,
                predictionTime: new Date().toISOString(),
                expiresAt: new Date(Date.now() + 43200000).toISOString(),
              },
            ]
      );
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

    incidentLayerRef.current = L.layerGroup().addTo(map);
    vehicleLayerRef.current = L.layerGroup().addTo(map);
    hotspotLayerRef.current = L.layerGroup().addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Update Layers dynamically when data or toggles change
  useEffect(() => {
    if (!mapRef.current) return;

    // 1. Incidents Layer
    if (incidentLayerRef.current) {
      incidentLayerRef.current.clearLayers();
      if (showIncidents) {
        incidents.forEach((inc) => {
          if (inc.location?.coordinates) {
            const [lng, lat] = inc.location.coordinates;
            let color = '#f59e0b';
            if (inc.priorityScore >= 90 || inc.severity === 'CRITICAL') color = '#f43f5e';
            if (['RESOLVED', 'VERIFIED', 'CLOSED'].includes(inc.status)) color = '#10b981';

            const marker = L.marker([lat, lng], {
              icon: L.divIcon({
                html: `
                  <div style="background-color: ${color}; color: white; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; font-weight: bold; font-size: 11px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(0,0,0,0.5); cursor: pointer;">
                    ${inc.priorityScore}
                  </div>
                `,
                className: 'admin-map-marker',
                iconSize: [28, 28],
                iconAnchor: [14, 14],
              }),
            });

            marker.bindPopup(`
              <div style="font-family: sans-serif; font-size: 12px; min-width: 180px;">
                <strong style="color: #059669;">${inc.incidentId || inc.id}</strong><br/>
                <strong>${inc.description}</strong><br/>
                <small style="color: #64748b;">📍 ${inc.address || 'Smart City Zone'}</small><br/>
                <div style="margin-top: 4px; display: flex; justify-content: space-between;">
                  <span>Priority: <b>${inc.priorityScore}/100</b></span>
                  <span style="color: ${color}; font-weight: bold;">${inc.status}</span>
                </div>
              </div>
            `);

            marker.on('click', () => {
              setSelectedIncident(inc);
            });

            marker.addTo(incidentLayerRef.current!);
          }
        });
      }
    }

    // 2. Vehicle Layer
    if (vehicleLayerRef.current) {
      vehicleLayerRef.current.clearLayers();
      if (showVehicles) {
        vehicles.forEach((v) => {
          if (v.currentLocation?.coordinates) {
            const [lng, lat] = v.currentLocation.coordinates;
            const marker = L.marker([lat, lng], {
              icon: L.divIcon({
                html: `
                  <div style="background-color: #0284c7; color: white; border-radius: 8px; padding: 4px 8px; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5); white-space: nowrap;">
                    🚛 ${v.vehicleCode}
                  </div>
                `,
                className: 'truck-marker',
                iconSize: [75, 26],
                iconAnchor: [37, 13],
              }),
            });

            marker.bindPopup(`
              <div style="font-family: sans-serif; font-size: 12px;">
                <strong>Vehicle: ${v.vehicleCode}</strong> (${v.type})<br/>
                <span>Payload: <b>${v.currentLoad} / ${v.capacity} kg</b></span><br/>
                <span>Status: <b style="color: #0284c7;">${v.status}</b></span>
              </div>
            `);

            marker.addTo(vehicleLayerRef.current!);
          }
        });
      }
    }

    // 3. Hotspot Risk Layer
    if (hotspotLayerRef.current) {
      hotspotLayerRef.current.clearLayers();
      if (showHotspots) {
        hotspots.forEach((h) => {
          if (h.location?.coordinates) {
            const [lng, lat] = h.location.coordinates;
            const circle = L.circle([lat, lng], {
              radius: 400,
              color: '#ef4444',
              fillColor: '#f87171',
              fillOpacity: 0.25,
              weight: 2,
              dashArray: '4, 6',
            });

            circle.bindPopup(`
              <div style="font-family: sans-serif; font-size: 12px;">
                <strong style="color: #dc2626;">🔥 Predicted Waste Hotspot</strong><br/>
                <span>Risk Score: <b>${h.riskScore || 90}%</b></span><br/>
                <small>${h.forecastWindow || 'Next 12 Hours'}</small>
              </div>
            `);

            circle.addTo(hotspotLayerRef.current!);
          }
        });
      }
    }
  }, [incidents, vehicles, hotspots, showIncidents, showVehicles, showHotspots]);

  const handleFlyTo = (coords: [number, number], inc: Complaint) => {
    if (mapRef.current) {
      mapRef.current.flyTo([coords[1], coords[0]], 15, { duration: 1.2 });
      setSelectedIncident(inc);
    }
  };

  const handleDispatchVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;

    setDispatchLoading(true);
    setDispatchSuccess(null);

    try {
      await api.post(`/incidents/${selectedIncident.id || selectedIncident.incidentId}/assign`, {
        vehicleId: selectedVehicleId,
        driverId: selectedVehicleId === 'T101' ? 'driver@nirvana.demo' : 'driver2@nirvana.demo',
        routeId: selectedVehicleId === 'T101' ? 'R-1001' : 'R-1002',
      });

      setDispatchSuccess(`Vehicle ${selectedVehicleId} successfully assigned to ${selectedIncident.incidentId}!`);

      // Update local state
      setIncidents((prev) =>
        prev.map((item) =>
          (item.id === selectedIncident.id || item.incidentId === selectedIncident.incidentId)
            ? { ...item, status: 'ASSIGNED', assignedVehicleId: selectedVehicleId }
            : item
        )
      );

      setTimeout(() => {
        setSelectedIncident(null);
        setDispatchSuccess(null);
      }, 2000);
    } catch {
      // Fallback demo success
      setDispatchSuccess(`Vehicle ${selectedVehicleId} assigned (Demo Mode)!`);
      setIncidents((prev) =>
        prev.map((item) =>
          (item.id === selectedIncident.id || item.incidentId === selectedIncident.incidentId)
            ? { ...item, status: 'ASSIGNED', assignedVehicleId: selectedVehicleId }
            : item
        )
      );
      setTimeout(() => {
        setSelectedIncident(null);
        setDispatchSuccess(null);
      }, 2000);
    } finally {
      setDispatchLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Interactive GIS Command Map"
        subtitle="Live city spatial view — track reported incidents, active collection trucks & XGBoost predicted hotspot polygons"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main GIS Map Box */}
        <div className="lg:col-span-3 glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 shadow-xl relative">
          <div className="flex flex-wrap items-center justify-between gap-3 px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                🗺️ Live GIS City Overlay (Leaflet OSM)
              </span>
              {loading && (
                <span className="text-[11px] text-emerald-400 font-bold animate-pulse ml-2">
                  Syncing GIS layers...
                </span>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-sky-400">🚛 Active Fleet ({vehicles.length})</span>
              <span className="flex items-center gap-1 text-rose-400">● Critical Priority</span>
              <span className="flex items-center gap-1 text-amber-400">● High Priority</span>
              <span className="flex items-center gap-1 text-emerald-400">● Resolved</span>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            id="admin-gis-map"
            className="w-full h-[540px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"
          ></div>
        </div>

        {/* Map Layers & Focus Sidebar */}
        <div className="space-y-4">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
              GIS Layer Controls
            </h3>

            <div className="space-y-2 text-xs font-bold text-slate-300">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <span className="flex items-center gap-2">📍 Live Incidents Layer</span>
                <input
                  type="checkbox"
                  checked={showIncidents}
                  onChange={(e) => setShowIncidents(e.target.checked)}
                  className="accent-emerald-500 w-4 h-4 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <span className="flex items-center gap-2">🚛 Vehicle Fleet Tracking</span>
                <input
                  type="checkbox"
                  checked={showVehicles}
                  onChange={(e) => setShowVehicles(e.target.checked)}
                  className="accent-sky-500 w-4 h-4 cursor-pointer"
                />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer hover:border-slate-700 transition-colors">
                <span className="flex items-center gap-2">🔥 XGBoost Hotspot Halos</span>
                <input
                  type="checkbox"
                  checked={showHotspots}
                  onChange={(e) => setShowHotspots(e.target.checked)}
                  className="accent-rose-500 w-4 h-4 cursor-pointer"
                />
              </label>
            </div>
          </div>

          {/* Active Incidents List Sidebar */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
            <div className="flex items-center justify-between">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
                Map Focus Incidents
              </h3>
              <span className="text-[11px] text-emerald-400 font-mono font-bold">{incidents.length} Spot(s)</span>
            </div>

            <div className="space-y-2.5 max-h-[300px] overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div
                  key={inc.id || inc.incidentId}
                  onClick={() => inc.location?.coordinates && handleFlyTo(inc.location.coordinates, inc)}
                  className={`p-3 rounded-xl bg-[#030712]/80 border transition-all text-xs space-y-1.5 cursor-pointer hover:scale-[1.02] ${
                    selectedIncident?.id === inc.id
                      ? 'border-emerald-500 bg-emerald-950/30'
                      : 'border-slate-800 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-400">{inc.incidentId || inc.id}</span>
                    <StatusBadge value={inc.status} type="status" />
                  </div>
                  <div className="font-bold text-white text-[11px] line-clamp-1">{inc.description}</div>
                  <div className="text-[10px] text-slate-400 font-mono line-clamp-1">📍 {inc.address}</div>
                  <div className="flex items-center justify-between pt-1 text-[10px] text-slate-400">
                    <span>Priority: <b className="text-emerald-400">{inc.priorityScore}/100</b></span>
                    <span className="text-indigo-400 font-bold">🔍 Focus on Map →</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Dispatch Modal */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#0b0f19] border border-emerald-500/40 w-full max-w-lg p-6 rounded-2xl shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2.5">
                <span className="text-2xl">🚛</span>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">
                    Dispatch Vehicle to {selectedIncident.incidentId || selectedIncident.id}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedIncident.address}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="w-8 h-8 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            {dispatchSuccess && (
              <div className="p-3 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 text-xs font-bold animate-fade-up">
                ✓ {dispatchSuccess}
              </div>
            )}

            <form onSubmit={handleDispatchVehicle} className="space-y-4">
              <div className="grid grid-cols-2 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                  <span className="text-slate-400 block mb-0.5">Priority Score</span>
                  <span className="text-base font-extrabold text-emerald-400">{selectedIncident.priorityScore} / 100</span>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                  <span className="text-slate-400 block mb-0.5">Severity</span>
                  <StatusBadge value={selectedIncident.severity || 'HIGH'} type="priority" />
                </div>
              </div>

              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Select Fleet Collection Truck
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {vehicles.map((v) => (
                    <button
                      type="button"
                      key={v.vehicleCode}
                      onClick={() => setSelectedVehicleId(v.vehicleCode)}
                      className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                        selectedVehicleId === v.vehicleCode
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-800 bg-[#030712] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div className="flex justify-between items-center font-bold font-mono">
                        <span>🚛 {v.vehicleCode}</span>
                        <span className="text-[10px] text-slate-400">{Math.round((v.currentLoad / v.capacity) * 100)}% Load</span>
                      </div>
                      <div className="text-[11px] text-slate-400 mt-1">{v.type}</div>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedIncident(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dispatchLoading}
                  className="btn-emerald-glow px-5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer flex items-center gap-2"
                >
                  {dispatchLoading ? 'Dispatching...' : `Confirm Dispatch ${selectedVehicleId} →`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
