import { useEffect, useRef, useState } from 'react';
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
  const mapContainerRef = useRef<HTMLDivElement | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    fetchNearbyIncidents();

    const handleLiveUpdate = () => {
      fetchNearbyIncidents();
    };

    window.addEventListener('waste:incident_update', handleLiveUpdate);
    return () => window.removeEventListener('waste:incident_update', handleLiveUpdate);
  }, []);

  const fetchNearbyIncidents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const list = response.data?.data?.content || response.data?.data || [];
      setIncidents(list);
    } catch (err) {
      console.error('Could not fetch nearby incidents', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!mapContainerRef.current) return;

    if (!mapRef.current) {
      const map = L.map(mapContainerRef.current).setView([23.0225, 72.5714], 12);
      L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
        attribution: '&copy; OpenStreetMap contributors',
        maxZoom: 19,
      }).addTo(map);

      layerGroupRef.current = L.layerGroup().addTo(map);
      mapRef.current = map;
    }

    if (layerGroupRef.current) {
      layerGroupRef.current.clearLayers();

      incidents.forEach((inc) => {
        if (inc.location && inc.location.coordinates) {
          const [lng, lat] = inc.location.coordinates;
          
          let color = '#f59e0b'; // amber
          if ((inc.priorityScore && inc.priorityScore >= 90) || inc.severity === 'CRITICAL') color = '#f43f5e'; // rose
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
            <div style="font-family: sans-serif; padding: 4px; color: #1e293b;">
              <strong style="color: #059669;">${inc.incidentId || inc.id}</strong> — ${inc.wasteCategory || 'Waste Report'}<br/>
              <small>${inc.address || 'Reported location'}</small><br/>
              <strong>Priority Score: ${inc.priorityScore || 50}/100</strong> (${Math.round((inc.overflowLevel || 0.8) * 100)}% overflow)<br/>
              <span style="font-weight: bold; color: ${color};">Status: ${inc.status}</span>
            </div>
          `;

          L.marker([lat, lng], { icon: customIcon })
            .addTo(layerGroupRef.current!)
            .bindPopup(popupContent);
        }
      });
    }
  }, [incidents]);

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
        subtitle="Interactive GIS map of community waste reports — confirm issues & track live truck dispatches"
      />

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Leaflet Map Box */}
        <div className="lg:col-span-2 glass-panel p-4 rounded-2xl border border-slate-800 space-y-3 shadow-xl">
          <div className="flex items-center justify-between px-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider flex items-center gap-2">
              <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
              Live GIS Community Map
            </span>
            <div className="flex items-center gap-3 text-[11px] font-bold">
              <span className="flex items-center gap-1 text-rose-400">● Critical (&gt;90)</span>
              <span className="flex items-center gap-1 text-amber-400">● High/Medium</span>
              <span className="flex items-center gap-1 text-emerald-400">● Resolved</span>
            </div>
          </div>

          <div
            ref={mapContainerRef}
            className="w-full h-[450px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10"
          ></div>
        </div>

        {/* Nearby Reports Feed */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
            <span>📋</span> Nearby Waste Reports
          </h3>

          {loading ? (
            <div className="text-center py-12 text-slate-400 text-xs font-semibold">
              Loading nearby reports...
            </div>
          ) : incidents.length === 0 ? (
            <div className="text-center py-12 space-y-2">
              <span className="text-3xl block">🌿</span>
              <p className="text-slate-400 text-xs font-bold">No active reports in this area</p>
              <p className="text-slate-500 text-[11px]">All neighborhood waste collection points are clean.</p>
            </div>
          ) : (
            <div className="space-y-3 max-h-[420px] overflow-y-auto pr-1">
              {incidents.map((inc) => (
                <div
                  key={inc.id || inc.incidentId}
                  className="p-3.5 rounded-xl bg-[#030712]/80 border border-slate-800 space-y-2 hover:border-emerald-500/30 transition-colors"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-mono text-xs font-bold text-emerald-400">{inc.incidentId || inc.id}</span>
                    <StatusBadge value={inc.status} type="status" />
                  </div>
                  <div className="text-xs font-bold text-white">{inc.description}</div>
                  <div className="text-[11px] text-slate-400">📍 {inc.address}</div>

                  <div className="flex items-center justify-between pt-2 border-t border-slate-800/80 text-[11px]">
                    <span className="font-bold text-emerald-400">Priority: {inc.priorityScore || 50}/100</span>
                    <button
                      onClick={() => handleUpvote(inc.id || inc.incidentId)}
                      className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-[11px] font-bold transition-all flex items-center gap-1 cursor-pointer"
                    >
                      <span>👍 Upvote</span>
                      <span className="bg-emerald-500/30 px-1.5 py-0.5 rounded text-[10px]">
                        {upvotes[inc.id || inc.incidentId] || 1}
                      </span>
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
