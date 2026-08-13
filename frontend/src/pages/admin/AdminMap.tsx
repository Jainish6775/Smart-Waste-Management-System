import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function AdminMap() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const list = response.data?.data?.content || response.data?.data || [];
      setIncidents(list);
    } catch (err) {
      console.error('Could not fetch map incidents', err);
      // Fallback demo incidents
      setIncidents([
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
          createdAt: new Date().toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) return;

    const mapContainer = document.getElementById('admin-gis-map');
    if (!mapContainer) return;

    const existingMap = (mapContainer as any)._leaflet_id;
    if (existingMap) return;

    const map = L.map('admin-gis-map').setView([23.0325, 72.5814], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    // Add incident markers
    incidents.forEach((inc) => {
      if (inc.location && inc.location.coordinates) {
        const [lng, lat] = inc.location.coordinates;

        let color = '#f59e0b';
        if (inc.priorityScore >= 90 || inc.severity === 'CRITICAL') color = '#f43f5e';
        if (inc.status === 'RESOLVED' || inc.status === 'CLOSED') color = '#10b981';

        const markerHtml = `
          <div style="background-color: ${color}; color: white; width: 28px; height: 28px; border-radius: 50%; border: 3px solid white; font-weight: font-bold; font-size: 11px; display: flex; align-items: center; justify-content: center; box-shadow: 0 0 10px rgba(0,0,0,0.5);">
            ${inc.priorityScore}
          </div>
        `;

        L.marker([lat, lng], {
          icon: L.divIcon({
            html: markerHtml,
            className: 'admin-map-marker',
            iconSize: [28, 28],
            iconAnchor: [14, 14],
          }),
        }).addTo(map).bindPopup(`
          <div style="font-family: sans-serif;">
            <strong style="color: #059669;">${inc.incidentId}</strong> — ${inc.description}<br/>
            <small>📍 ${inc.address}</small><br/>
            <strong>Priority: ${inc.priorityScore}/100</strong><br/>
            <span style="color: ${color}; font-weight: bold;">Status: ${inc.status}</span>
          </div>
        `);
      }
    });

    // Add Vehicle Markers (T101, T102)
    const vehicles = [
      { code: 'T101', lat: 23.0200, lng: 72.5700, load: '2400/5000 kg' },
      { code: 'T102', lat: 23.0400, lng: 72.5900, load: '1800/5000 kg' },
    ];

    vehicles.forEach((v) => {
      L.marker([v.lat, v.lng], {
        icon: L.divIcon({
          html: `<div style="background-color: #0284c7; color: white; border-radius: 8px; padding: 3px 6px; font-weight: bold; font-size: 11px; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);">🚛 ${v.code}</div>`,
          className: 'truck-marker',
          iconSize: [75, 26],
          iconAnchor: [37, 13],
        }),
      }).addTo(map).bindPopup(`<strong>Vehicle ${v.code}</strong><br/>Load: ${v.load}`);
    });

    return () => {
      map.remove();
    };
  }, [loading, incidents]);

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Interactive GIS Command Map"
        subtitle="Live city spatial view — track reported incidents, active collection trucks & XGBoost predicted hotspot polygons"
      />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
        {/* Main GIS Map Box */}
        <div className="lg:col-span-3 glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
          <div className="flex items-center justify-between px-2">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
              <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
                🗺️ Live GIS City Overlay (Leaflet OSM)
              </span>
            </div>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-sky-400">🚛 Active Fleet</span>
              <span className="flex items-center gap-1 text-rose-400">● Critical Priority</span>
              <span className="flex items-center gap-1 text-emerald-400">● Resolved</span>
            </div>
          </div>

          <div
            id="admin-gis-map"
            className="w-full h-[520px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"
          ></div>
        </div>

        {/* Map Layers & Hotspot Legend */}
        <div className="space-y-4">
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
              GIS Layer Controls
            </h3>

            <div className="space-y-2 text-xs font-bold text-slate-300">
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer">
                <span>📍 Live Incidents Layer</span>
                <input type="checkbox" defaultChecked className="accent-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer">
                <span>🚛 Vehicle Fleet Tracking</span>
                <input type="checkbox" defaultChecked className="accent-emerald-500" />
              </label>
              <label className="flex items-center justify-between p-2.5 rounded-xl bg-[#030712]/80 border border-slate-800 cursor-pointer">
                <span>🔥 XGBoost Hotspot Polygons</span>
                <input type="checkbox" defaultChecked className="accent-emerald-500" />
              </label>
            </div>
          </div>

          {/* Active Incidents List Sidebar */}
          <div className="glass-panel p-5 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
            <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
              Map Focus Incidents
            </h3>

            <div className="space-y-2.5 max-h-[260px] overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div key={inc.id} className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800 text-xs space-y-1">
                  <div className="flex items-center justify-between">
                    <span className="font-mono font-bold text-emerald-400">{inc.incidentId}</span>
                    <StatusBadge value={inc.status} type="status" />
                  </div>
                  <div className="font-bold text-white text-[11px]">{inc.description}</div>
                  <div className="text-[10px] text-slate-400 font-mono">📍 {inc.address}</div>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
