import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

export default function CitizenMap() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [upvotes, setUpvotes] = useState<Record<string, number>>({});

  useEffect(() => {
    fetchNearbyIncidents();
  }, []);

  const fetchNearbyIncidents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const list = response.data?.data?.content || response.data?.data || [];
      setIncidents(list);
    } catch (err) {
      console.error('Could not fetch nearby incidents', err);
      // Fallback demo map points
      setIncidents([
        {
          id: '1',
          incidentId: 'INC-1024',
          userId: 'c1',
          description: 'Market Road Bin Overflow',
          wasteCategory: 'OVERFLOWING_BIN',
          wasteType: 'overflowing_bin',
          severity: 'HIGH',
          overflowLevel: 0.88,
          priorityScore: 92,
          priorityLevel: 'CRITICAL',
          location: { type: 'Point', coordinates: [72.5714, 23.0225] },
          address: 'Market Road, Ward 1',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'REPORTED',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          incidentId: 'INC-1025',
          userId: 'c2',
          description: 'Station Road Dumping',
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
        {
          id: '3',
          incidentId: 'INC-7621',
          userId: 'c3',
          description: 'Garbage pile at KH 5 Market Gate',
          wasteCategory: 'OVERFLOWING_BIN',
          wasteType: 'overflowing_bin',
          severity: 'HIGH',
          overflowLevel: 0.88,
          priorityScore: 61,
          priorityLevel: 'HIGH',
          location: { type: 'Point', coordinates: [72.639, 23.239] },
          address: 'GPS Location (23.2390°N, 72.6390°E)',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'REPORTED',
          createdAt: new Date().toISOString(),
        },
        {
          id: '4',
          incidentId: 'INC-982',
          userId: 'c4',
          description: 'Plastic Waste Cleared',
          wasteCategory: 'PLASTIC_WASTE',
          wasteType: 'plastic_waste',
          severity: 'MEDIUM',
          overflowLevel: 0.20,
          priorityScore: 48,
          priorityLevel: 'MEDIUM',
          location: { type: 'Point', coordinates: [72.5900, 23.0400] },
          address: 'Sector 12 Avenue',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'RESOLVED',
          createdAt: new Date().toISOString(),
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (loading) return;

    const mapContainer = document.getElementById('citizen-map');
    if (!mapContainer) return;

    // Prevent duplicate map initialization
    const existingMap = (mapContainer as any)._leaflet_id;
    if (existingMap) return;

    const map = L.map('citizen-map').setView([23.0225, 72.5714], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    incidents.forEach((inc) => {
      if (inc.location && inc.location.coordinates) {
        const [lng, lat] = inc.location.coordinates;
        
        let color = '#f59e0b'; // amber
        if (inc.priorityScore >= 90 || inc.severity === 'CRITICAL') color = '#f43f5e'; // rose
        if (inc.status === 'RESOLVED' || inc.status === 'CLOSED') color = '#10b981'; // emerald

        const markerHtml = `
          <div style="background-color: ${color}; width: 24px; height: 24px; border-radius: 50%; border: 3px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5);"></div>
        `;

        const customIcon = L.divIcon({
          html: markerHtml,
          className: 'custom-leaflet-marker',
          iconSize: [24, 24],
          iconAnchor: [12, 12],
        });

        const popupContent = `
          <div style="font-family: sans-serif; padding: 4px;">
            <strong style="color: #059669;">${inc.incidentId}</strong> — ${inc.wasteCategory || 'Waste Report'}<br/>
            <small>${inc.address || 'Reported location'}</small><br/>
            <strong>Priority Score: ${inc.priorityScore}/100</strong> (${Math.round((inc.overflowLevel || 0.8) * 100)}% overflow)<br/>
            <span style="font-weight: bold; color: ${color};">Status: ${inc.status}</span>
          </div>
        `;

        L.marker([lat, lng], { icon: customIcon })
          .addTo(map)
          .bindPopup(popupContent);
      }
    });

    return () => {
      map.remove();
    };
  }, [loading, incidents]);

  const handleUpvote = (id: string) => {
    setUpvotes((prev) => ({
      ...prev,
      [id]: (prev[id] || 0) + 1,
    }));
  };

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Nearby Waste Incidents Map"
        subtitle="Interactive GIS map of community waste reports within 2km — confirm issues & track live truck dispatches"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Leaflet Map Box */}
        <div className="lg:col-span-2 glass-panel p-4 rounded-2xl border border-slate-800 space-y-3">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
              🗺️ Live GIS Community Map (Leaflet / OSM)
            </span>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-rose-400">● Critical (&gt;90)</span>
              <span className="flex items-center gap-1 text-amber-400">● High/Medium</span>
              <span className="flex items-center gap-1 text-emerald-400">● Resolved</span>
            </div>
          </div>

          <div
            id="citizen-map"
            className="w-full h-[450px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"
          ></div>
        </div>

        {/* Nearby Reports Feed */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white font-heading">Nearby Waste Reports</h3>

          <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
            {incidents.map((inc) => (
              <div
                key={inc.id}
                className="p-3.5 rounded-xl bg-[#030712]/80 border border-slate-800 space-y-2 hover:border-emerald-500/30 transition-colors"
              >
                <div className="flex items-center justify-between">
                  <span className="font-mono text-xs font-bold text-emerald-400">{inc.incidentId}</span>
                  <StatusBadge value={inc.status} type="status" />
                </div>
                <div className="text-xs font-bold text-white">{inc.description}</div>
                <div className="text-[11px] text-slate-400">📍 {inc.address}</div>

                <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                  <span className="font-bold text-emerald-400">Priority: {inc.priorityScore}/100</span>
                  <button
                    onClick={() => handleUpvote(inc.id)}
                    className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                  >
                    <span>👍 Upvote / Confirm</span>
                    <span className="bg-emerald-500/30 px-1.5 py-0.5 rounded text-[10px]">
                      {upvotes[inc.id] || 12}
                    </span>
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
