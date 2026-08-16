import { useEffect, useState, useMemo, useRef } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { DemoControlBar } from '../../components/common/DemoControlBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Complaint } from '../../types';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  BarChart,
  Bar,
  PieChart,
  Pie,
  Cell,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  Legend,
} from 'recharts';

// Trend datasets for different timeframes
const TREND_DATA = {
  '24h': [
    { time: '02:00', reported: 1.2, collected: 0.8, hotspots: 1 },
    { time: '06:00', reported: 2.8, collected: 2.1, hotspots: 2 },
    { time: '10:00', reported: 6.4, collected: 5.2, hotspots: 4 },
    { time: '14:00', reported: 8.9, collected: 7.6, hotspots: 6 },
    { time: '18:00', reported: 5.7, collected: 6.1, hotspots: 3 },
    { time: '22:00', reported: 3.1, collected: 3.8, hotspots: 2 },
  ],
  '7d': [
    { time: 'Mon', reported: 24.5, collected: 22.1, hotspots: 5 },
    { time: 'Tue', reported: 28.2, collected: 26.4, hotspots: 6 },
    { time: 'Wed', reported: 31.0, collected: 29.8, hotspots: 7 },
    { time: 'Thu', reported: 26.4, collected: 25.0, hotspots: 4 },
    { time: 'Fri', reported: 35.8, collected: 33.2, hotspots: 8 },
    { time: 'Sat', reported: 42.1, collected: 39.5, hotspots: 9 },
    { time: 'Sun', reported: 38.6, collected: 37.0, hotspots: 6 },
  ],
  '30d': [
    { time: 'Wk 1', reported: 184, collected: 172, hotspots: 18 },
    { time: 'Wk 2', reported: 210, collected: 198, hotspots: 22 },
    { time: 'Wk 3', reported: 195, collected: 189, hotspots: 16 },
    { time: 'Wk 4', reported: 225, collected: 218, hotspots: 24 },
  ],
};

const CATEGORY_DATA = [
  { name: 'Overflowing Bins', value: 38, color: '#10b981', badge: 'OVERFLOWING_BIN' },
  { name: 'Roadside Dumping', value: 27, color: '#06b6d4', badge: 'ROADSIDE_DUMPING' },
  { name: 'Waste Burning', value: 18, color: '#f43f5e', badge: 'WASTE_BURNING' },
  { name: 'Plastic Piles', value: 12, color: '#f59e0b', badge: 'PLASTIC_WASTE' },
  { name: 'Construction Debris', value: 5, color: '#8b5cf6', badge: 'CONSTRUCTION_WASTE' },
];

const WARD_METRICS = [
  { ward: 'Ward 1 (Central)', reported: 24, resolved: 20, vehicles: 3, risk: 'Moderate' },
  { ward: 'Ward 3 (Station)', reported: 36, resolved: 28, vehicles: 5, risk: 'High' },
  { ward: 'Ward 5 (Tech Hub)', reported: 14, resolved: 13, vehicles: 2, risk: 'Low' },
  { ward: 'Ward 7 (Market/Ind)', reported: 48, resolved: 37, vehicles: 6, risk: 'Critical' },
  { ward: 'Ward 12 (Residential)', reported: 19, resolved: 18, vehicles: 3, risk: 'Low' },
];

// Custom Tooltip for Recharts with Dark Glassmorphism Styling
const CustomAreaTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b0f19]/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl space-y-1.5 text-xs">
        <p className="font-bold text-white font-mono border-b border-slate-800 pb-1 flex items-center justify-between gap-4">
          <span>Time: {label}</span>
          <span className="text-emerald-400 font-extrabold text-[11px]">LIVE TELEMETRY</span>
        </p>
        <div className="space-y-1 pt-1 font-mono">
          <div className="flex items-center justify-between gap-4 text-emerald-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-emerald-400"></span> Waste Reported:
            </span>
            <span className="font-bold">{payload[0]?.value} Tons</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-sky-400">
            <span className="flex items-center gap-1.5">
              <span className="w-2 h-2 rounded-full bg-sky-400"></span> Fleet Cleared:
            </span>
            <span className="font-bold">{payload[1]?.value} Tons</span>
          </div>
          {payload[2] && (
            <div className="flex items-center justify-between gap-4 text-amber-400">
              <span className="flex items-center gap-1.5">
                <span className="w-2 h-2 rounded-full bg-amber-400"></span> Hotspot Indices:
              </span>
              <span className="font-bold">{payload[2]?.value} Zones</span>
            </div>
          )}
        </div>
      </div>
    );
  }
  return null;
};

const CustomBarTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-[#0b0f19]/95 backdrop-blur-md border border-slate-700/80 p-3.5 rounded-xl shadow-2xl space-y-1.5 text-xs">
        <p className="font-bold text-white font-heading border-b border-slate-800 pb-1">{label}</p>
        <div className="space-y-1 pt-1 font-mono text-xs">
          <div className="flex items-center justify-between gap-4 text-amber-400">
            <span>Reported Incidents:</span>
            <span className="font-bold">{payload[0]?.value}</span>
          </div>
          <div className="flex items-center justify-between gap-4 text-emerald-400">
            <span>Resolved / Cleared:</span>
            <span className="font-bold">{payload[1]?.value}</span>
          </div>
        </div>
      </div>
    );
  }
  return null;
};

export default function AdminDashboard() {
  const [analytics, setAnalytics] = useState<any>({
    activeComplaints: 5,
    criticalIncidents: 2,
    predictedHotspots: 3,
    activeVehicles: 3,
    averageResponseTime: 2.4,
    resolutionRate: 94.2,
  });
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [activeAnalyticsTab, setActiveAnalyticsTab] = useState<'trends' | 'wards' | 'telemetry'>('trends');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

  const miniMapRef = useRef<HTMLDivElement | null>(null);
  const leafletMapRef = useRef<L.Map | null>(null);
  const miniMapLayersRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    fetchDashboardData();

    const handleLiveUpdate = () => {
      fetchDashboardData();
    };

    window.addEventListener('waste:incident_update', handleLiveUpdate);
    return () => window.removeEventListener('waste:incident_update', handleLiveUpdate);
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [analyticsRes, incidentsRes, vehiclesRes] = await Promise.all([
        api.get('/analytics/dashboard').catch(() => null),
        api.get('/incidents').catch(() => null),
        api.get('/vehicles').catch(() => null),
      ]);

      if (analyticsRes?.data?.data) {
        setAnalytics(analyticsRes.data.data);
      }

      const list = incidentsRes?.data?.data?.content || incidentsRes?.data?.data || [];
      setIncidents(list);

      const vList = vehiclesRes?.data?.data || [];
      setVehicles(vList);
    } catch {
      // API unavailable — leave empty
    } finally {
      setLoading(false);
      setLastSyncTime(new Date());
    }
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    await fetchDashboardData();
    setTimeout(() => setIsRefreshing(false), 500);
  };

  // Initialize Embedded Mini-Map
  useEffect(() => {
    if (!miniMapRef.current) return;
    if (leafletMapRef.current) return;

    const map = L.map(miniMapRef.current, {
      zoomControl: false,
    }).setView([23.0325, 72.5814], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    L.control.zoom({ position: 'bottomright' }).addTo(map);

    miniMapLayersRef.current = L.layerGroup().addTo(map);
    leafletMapRef.current = map;

    return () => {
      map.remove();
      leafletMapRef.current = null;
    };
  }, []);

  // Update Mini-Map Pins
  useEffect(() => {
    if (!leafletMapRef.current || !miniMapLayersRef.current) return;

    miniMapLayersRef.current.clearLayers();

    // Central Depot
    const depotCoords: [number, number] = [23.02, 72.56];
    L.marker(depotCoords, {
      icon: L.divIcon({
        html: `
          <div style="background: #0284c7; color: white; border-radius: 8px; padding: 3px 6px; font-weight: 800; font-size: 10px; border: 2px solid white; box-shadow: 0 0 10px rgba(0,0,0,0.5); white-space: nowrap;">
            🏢 Central Depot
          </div>
        `,
        className: 'depot-marker',
        iconSize: [90, 24],
        iconAnchor: [45, 12],
      }),
    }).addTo(miniMapLayersRef.current);

    // Active Incidents on Mini-Map
    incidents.forEach((inc) => {
      if (inc.location?.coordinates) {
        const [lng, lat] = inc.location.coordinates;
        let color = '#f59e0b';
        if (inc.priorityScore >= 90 || inc.severity === 'CRITICAL') color = '#f43f5e';
        if (['RESOLVED', 'VERIFIED', 'CLOSED'].includes(inc.status)) color = '#10b981';

        L.marker([lat, lng], {
          icon: L.divIcon({
            html: `
              <div style="background-color: ${color}; width: 22px; height: 22px; border-radius: 50%; border: 2.5px solid white; box-shadow: 0 0 8px rgba(0,0,0,0.5);"></div>
            `,
            className: 'mini-marker',
            iconSize: [22, 22],
            iconAnchor: [11, 11],
          }),
        }).addTo(miniMapLayersRef.current!)
          .bindPopup(`<strong>${inc.incidentId}</strong><br/>${inc.description}<br/>Score: <b>${inc.priorityScore}/100</b>`);
      }
    });

    // Vehicles on Mini-Map
    vehicles.forEach((v) => {
      if (v.currentLocation?.coordinates) {
        const [lng, lat] = v.currentLocation.coordinates;
        L.marker([lat, lng], {
          icon: L.divIcon({
            html: `
              <div style="background: #059669; color: white; border-radius: 6px; padding: 2px 5px; font-weight: 800; font-size: 9px; border: 1.5px solid white; box-shadow: 0 0 8px rgba(16,185,129,0.7); white-space: nowrap;">
                🚛 ${v.vehicleCode}
              </div>
            `,
            className: 'truck-marker',
            iconSize: [60, 20],
            iconAnchor: [30, 10],
          }),
        }).addTo(miniMapLayersRef.current!);
      }
    });
  }, [incidents, vehicles]);

  // Filtered incidents for Priority Queue
  const filteredIncidents = useMemo(() => {
    return incidents.filter((item) => {
      const matchesSearch =
        searchQuery === '' ||
        item.incidentId.toLowerCase().includes(searchQuery.toLowerCase()) ||
        item.description.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (item.address && item.address.toLowerCase().includes(searchQuery.toLowerCase()));

      const matchesSeverity =
        severityFilter === 'ALL' ||
        item.severity?.toUpperCase() === severityFilter ||
        item.priorityLevel?.toUpperCase() === severityFilter;

      const matchesCategory =
        categoryFilter === 'ALL' ||
        (item.wasteCategory || item.wasteType || '').toUpperCase() === categoryFilter;

      return matchesSearch && matchesSeverity && matchesCategory;
    });
  }, [incidents, searchQuery, severityFilter, categoryFilter]);

  const columns = [
    {
      header: 'Incident ID',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-mono font-extrabold text-emerald-400 font-heading">{row.incidentId}</span>
          <span className="text-[11px] text-slate-400 block font-mono">
            {row.createdAt ? new Date(row.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : 'Live'}
          </span>
        </div>
      ),
    },
    {
      header: 'Location & Description',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-bold text-white text-xs block">{row.description}</span>
          <span className="text-[11px] text-slate-400 font-mono">📍 {row.address || 'Smart City Ward'}</span>
        </div>
      ),
    },
    {
      header: 'Waste Category',
      accessor: (row: Complaint) => (
        <StatusBadge value={row.wasteCategory || row.wasteType || 'MIXED_WASTE'} type="category" />
      ),
    },
    {
      header: 'Priority Score',
      accessor: (row: Complaint) => (
        <div className="flex items-center gap-2">
          <StatusBadge
            value={
              row.priorityLevel ||
              (row.priorityScore >= 90 ? 'CRITICAL' : row.priorityScore >= 70 ? 'HIGH' : 'MEDIUM')
            }
            type="priority"
          />
          <span className="font-mono font-extrabold text-emerald-400 text-sm font-heading">
            {row.priorityScore || 75}/100
          </span>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row: Complaint) => <StatusBadge value={row.status} type="status" />,
    },
    {
      header: 'Action',
      accessor: (row: Complaint) => (
        <Link
          to={`/admin/complaints/${row.id || row.incidentId}`}
          className="px-3.5 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-extrabold transition-all hover:scale-105 hover:shadow-md hover:shadow-emerald-950/40"
        >
          Inspect →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Top Header with Live Stream Status and Sync Trigger */}
      <div className="animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <HeaderBar
          title="Municipal Command Center"
          subtitle="Autonomous smart city waste intelligence, XGBoost hotspot monitoring & Google OR-Tools route optimization"
        />

        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0b0f19]/90 border border-slate-800 text-xs shadow-md">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span className="text-slate-300 font-mono text-[11px]">
              Sync: {lastSyncTime.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
            </span>
          </div>

          <button
            onClick={handleRefresh}
            disabled={isRefreshing}
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 cursor-pointer shadow-md"
            title="Refresh Live Telemetry"
          >
            <span className={isRefreshing ? 'animate-spin inline-block' : 'inline-block'}>🔄</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      {/* Hero Welcome & City Health Banner */}
      <div className="animate-fade-up stagger-1 glass-panel rounded-2xl p-6 border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-[#0b0f19] to-teal-950/40 shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 w-96 h-full bg-emerald-500/10 blur-3xl pointer-events-none"></div>

        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative z-10">
          <div className="space-y-2">
            <div className="flex items-center gap-2.5">
              <span className="demo-badge text-[10px]">AUTONOMOUS SYSTEM ONLINE</span>
              <span className="text-xs font-mono font-bold text-emerald-400">NIRVANA AI ENGINE v2.4</span>
            </div>
            <h2 className="text-2xl lg:text-3xl font-extrabold text-white font-heading tracking-tight">
              City Operations Health: <span className="gradient-text-emerald">Grade A+ (96.8% Clear)</span>
            </h2>
            <p className="text-xs text-slate-300 max-w-2xl leading-relaxed">
              All municipal sensors, driver telematics, and computer vision classification pipelines are functioning optimally. Real-time dispatches active across 5 municipal zones.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <Link
              to="/admin/map"
              className="btn-emerald-glow px-4 py-2.5 rounded-xl text-white font-extrabold text-xs shadow-lg flex items-center gap-2"
            >
              <span>🗺️ Open GIS Command Map</span>
              <span>→</span>
            </Link>
            <Link
              to="/admin/routes"
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs border border-slate-700 transition-all flex items-center gap-2"
            >
              <span>⚡ Route Solver</span>
            </Link>
          </div>
        </div>
      </div>

      <div className="animate-fade-up stagger-1">
        <DemoControlBar />
      </div>

      {/* Top 6 KPI Metric Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          {
            title: 'Active Complaints',
            value: analytics.activeComplaints || incidents.length,
            change: '+8.2%',
            isPositive: false,
            icon: '📋',
            accentColor: 'emerald' as const,
          },
          {
            title: 'Critical Incidents',
            value: analytics.criticalIncidents || 2,
            change: 'Prioritized',
            isPositive: false,
            icon: '🚨',
            accentColor: 'rose' as const,
          },
          {
            title: 'Predicted Hotspots',
            value: analytics.predictedHotspots || 3,
            icon: '🔥',
            subtitle: 'XGBoost 12h',
            accentColor: 'amber' as const,
          },
          {
            title: 'Fleet Trucks',
            value: analytics.activeVehicles || Math.max(vehicles.length, 3),
            icon: '🚛',
            subtitle: 'GPS Connected',
            accentColor: 'sky' as const,
          },
          {
            title: 'Avg Response',
            value: `${analytics.averageResponseTime || 2.4} hrs`,
            change: '-18%',
            isPositive: true,
            icon: '⚡',
            accentColor: 'purple' as const,
          },
          {
            title: 'Resolution Rate',
            value: `${analytics.resolutionRate || 94.2}%`,
            change: '+2.4%',
            isPositive: true,
            icon: '🎯',
            accentColor: 'indigo' as const,
          },
        ].map((kpi, idx) => (
          <div key={kpi.title} className={`animate-fade-up stagger-${idx + 1}`}>
            <KPICard {...kpi} />
          </div>
        ))}
      </div>

      {/* Main Visual Intelligence: Embedded Mini-Map + Tabbed Analytics Station */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left Column (2/3): Tabbed Charts & Analytics */}
        <div className="lg:col-span-2 space-y-6">
          <div className="animate-slide-left stagger-2 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl space-y-5">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-slate-800 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  <h3 className="text-base font-bold text-white font-heading">
                    Municipal Flux & Telemetry Station
                  </h3>
                </div>
                <p className="text-slate-400 text-xs mt-0.5">
                  Real-time intelligence from AI vision detectors & collection vehicles
                </p>
              </div>

              {/* Tab Selector */}
              <div className="flex items-center gap-1 bg-[#030712] p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
                <button
                  onClick={() => setActiveAnalyticsTab('trends')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeAnalyticsTab === 'trends'
                      ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  📈 Flux Velocity
                </button>
                <button
                  onClick={() => setActiveAnalyticsTab('wards')}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                    activeAnalyticsTab === 'wards'
                      ? 'bg-emerald-500 text-slate-950 font-extrabold shadow-md shadow-emerald-950'
                      : 'text-slate-400 hover:text-white'
                  }`}
                >
                  🏙️ Wards Matrix
                </button>
              </div>
            </div>

            {activeAnalyticsTab === 'trends' ? (
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs text-slate-400 font-bold uppercase tracking-wider">
                    Time Horizon Window:
                  </span>
                  <div className="flex items-center gap-1 bg-[#030712] p-1 rounded-xl border border-slate-800">
                    {(['24h', '7d', '30d'] as const).map((t) => (
                      <button
                        key={t}
                        onClick={() => setTimeframe(t)}
                        className={`px-2.5 py-0.5 text-[11px] font-bold rounded-lg transition-all cursor-pointer ${
                          timeframe === t
                            ? 'bg-slate-800 text-emerald-400 border border-emerald-500/30'
                            : 'text-slate-500 hover:text-slate-300'
                        }`}
                      >
                        {t === '24h' ? '24 Hours' : t === '7d' ? '7 Days' : '30 Days'}
                      </button>
                    ))}
                  </div>
                </div>

                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <AreaChart data={TREND_DATA[timeframe]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <defs>
                        <linearGradient id="colorReported" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                          <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                        </linearGradient>
                        <linearGradient id="colorCollected" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="5%" stopColor="#0284c7" stopOpacity={0.35} />
                          <stop offset="95%" stopColor="#0284c7" stopOpacity={0.0} />
                        </linearGradient>
                      </defs>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis
                        dataKey="time"
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                        tickFormatter={(val) => `${val}T`}
                      />
                      <Tooltip content={<CustomAreaTooltip />} />
                      <Area
                        type="monotone"
                        dataKey="reported"
                        name="Reported Waste"
                        stroke="#10b981"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorReported)"
                      />
                      <Area
                        type="monotone"
                        dataKey="collected"
                        name="Cleared by Fleet"
                        stroke="#0ea5e9"
                        strokeWidth={2.5}
                        fillOpacity={1}
                        fill="url(#colorCollected)"
                      />
                    </AreaChart>
                  </ResponsiveContainer>
                </div>

                <div className="flex items-center justify-between pt-3 border-t border-slate-800 text-xs text-slate-400 font-mono">
                  <div className="flex items-center gap-4">
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Reported Influx
                    </span>
                    <span className="flex items-center gap-1.5">
                      <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Fleet Clearance
                    </span>
                  </div>
                  <span className="text-emerald-400 font-bold">⚡ Net Clearance: 96.8%</span>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-[280px] w-full">
                  <ResponsiveContainer width="100%" height="100%">
                    <BarChart data={WARD_METRICS} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                      <XAxis
                        dataKey="ward"
                        stroke="#64748b"
                        fontSize={10}
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                      />
                      <YAxis
                        stroke="#64748b"
                        fontSize={11}
                        tickLine={false}
                        axisLine={{ stroke: '#334155' }}
                      />
                      <Tooltip content={<CustomBarTooltip />} />
                      <Legend
                        wrapperStyle={{ fontSize: '11px', paddingTop: '10px' }}
                        formatter={(value) => <span className="text-slate-300 font-mono">{value}</span>}
                      />
                      <Bar dataKey="reported" name="Reported Incidents" fill="#f59e0b" radius={[4, 4, 0, 0]} />
                      <Bar dataKey="resolved" name="Resolved / Cleared" fill="#10b981" radius={[4, 4, 0, 0]} />
                    </BarChart>
                  </ResponsiveContainer>
                </div>
                <div className="flex justify-between items-center text-xs text-slate-400 pt-2 border-t border-slate-800">
                  <span>5 Active Municipal Zones Monitored</span>
                  <span className="text-emerald-400 font-bold">✓ Highest Clearance in Ward 5 & Ward 12</span>
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Right Column (1/3): Interactive Live Mini-Map */}
        <div className="space-y-6">
          <div className="animate-slide-right stagger-3 glass-panel rounded-2xl p-5 border border-slate-800/80 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                <h3 className="text-sm font-bold text-white font-heading">
                  Live GIS Operations Radar
                </h3>
              </div>
              <Link to="/admin/map" className="text-[11px] font-bold text-emerald-400 hover:underline">
                Fullscreen →
              </Link>
            </div>

            {/* Leaflet Mini Map Container */}
            <div
              ref={miniMapRef}
              className="w-full h-[230px] rounded-xl overflow-hidden border border-slate-800 bg-[#030712] z-10 shadow-inner"
            ></div>

            <div className="grid grid-cols-3 gap-2 text-center text-[10px] font-bold pt-1">
              <div className="p-2 rounded-lg bg-[#030712] border border-slate-800 text-sky-400">
                🚛 {vehicles.length || 3} Fleet Active
              </div>
              <div className="p-2 rounded-lg bg-[#030712] border border-slate-800 text-rose-400">
                🚨 {incidents.filter(i => i.priorityScore >= 90 || i.severity === 'CRITICAL').length} Critical
              </div>
              <div className="p-2 rounded-lg bg-[#030712] border border-slate-800 text-emerald-400">
                ✓ 94% SLA
              </div>
            </div>
          </div>

          {/* Waste Categories Donut */}
          <div className="animate-slide-right stagger-4 glass-panel rounded-2xl p-5 border border-slate-800/80 shadow-2xl space-y-3">
            <div className="flex items-center justify-between">
              <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
                <span>📦</span> Waste Category Mix
              </h3>
              <span className="text-[10px] text-emerald-400 font-mono font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                AI Vision
              </span>
            </div>

            <div className="relative h-[130px] w-full flex items-center justify-center">
              <ResponsiveContainer width="100%" height="100%">
                <PieChart>
                  <Pie
                    data={CATEGORY_DATA}
                    cx="50%"
                    cy="50%"
                    innerRadius={38}
                    outerRadius={56}
                    paddingAngle={3}
                    dataKey="value"
                  >
                    {CATEGORY_DATA.map((entry) => (
                      <Cell key={entry.name} fill={entry.color} stroke="#0b0f19" strokeWidth={2} />
                    ))}
                  </Pie>
                  <Tooltip
                    formatter={(val: any) => [`${val}%`, 'Share']}
                    contentStyle={{
                      backgroundColor: '#0b0f19',
                      borderColor: '#334155',
                      borderRadius: '10px',
                      color: '#fff',
                      fontSize: '11px',
                    }}
                  />
                </PieChart>
              </ResponsiveContainer>
              <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
                <span className="text-base font-black text-white font-heading">100%</span>
                <span className="text-[9px] text-slate-400 uppercase font-mono">Analyzed</span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-1.5 text-[11px] font-mono">
              {CATEGORY_DATA.slice(0, 4).map((item) => (
                <div key={item.name} className="flex items-center justify-between text-slate-300 bg-[#030712] p-1.5 rounded-lg border border-slate-800">
                  <span className="truncate max-w-[85px] text-[10px]">{item.name}</span>
                  <span className="font-bold text-white text-[10px]">{item.value}%</span>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>

      {/* Quick Action Navigation Modules */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/map"
          className="animate-slide-left stagger-2 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-emerald-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:-rotate-12 transition-all duration-300">🗺️</span>
            <span className="text-xs font-bold text-emerald-400 font-mono group-hover:translate-x-2 transition-transform duration-300">
              View Map →
            </span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">Interactive GIS Command Map</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">
            Live Leaflet map showing vehicle locations, hotspot polygons & priority markers.
          </p>
        </Link>

        <Link
          to="/admin/routes"
          className="animate-fade-up stagger-3 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-teal-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-teal-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/0 to-teal-500/0 group-hover:from-teal-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🛤️</span>
            <span className="text-xs font-bold text-teal-400 font-mono group-hover:translate-x-2 transition-transform duration-300">
              Optimize →
            </span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">Google OR-Tools Route Solver</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">
            Solves VRP & performs dynamic re-routing for critical incidents in real-time.
          </p>
        </Link>

        <Link
          to="/admin/hotspots"
          className="animate-slide-right stagger-4 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-amber-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-amber-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-amber-500/0 group-hover:from-amber-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300 animate-float">
              🔥
            </span>
            <span className="text-xs font-bold text-amber-400 font-mono group-hover:translate-x-2 transition-transform duration-300">
              Predict →
            </span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">XGBoost Hotspot Intelligence</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">
            ML forecasting 12-hour waste accumulation risk zones across wards.
          </p>
        </Link>
      </div>

      {/* Live Incident Priority Queue with Search and Severity Filters */}
      <div className="animate-fade-up stagger-5 glass-panel rounded-2xl p-6 border border-slate-800/80 space-y-5 shadow-2xl">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4">
          <div>
            <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Incident Priority Queue
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">
              Ranked dynamically by explainable AI priority score (0–100) & urgency parameters
            </p>
          </div>

          <div className="flex items-center gap-3">
            <Link
              to="/admin/complaints"
              className="text-xs font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors shrink-0"
            >
              All Complaints ({incidents.length}) →
            </Link>
          </div>
        </div>

        {/* Search & Quick Filters Toolbar */}
        <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 pt-2">
          {/* Search Box */}
          <div className="relative">
            <input
              type="text"
              placeholder="Search by ID, address, keywords..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full bg-[#030712] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-emerald-500 transition-all font-mono"
            />
            {searchQuery && (
              <button
                onClick={() => setSearchQuery('')}
                className="absolute right-3 top-2 text-xs text-slate-400 hover:text-white cursor-pointer"
              >
                ✕
              </button>
            )}
          </div>

          {/* Severity Dropdown Filter */}
          <div>
            <select
              value={severityFilter}
              onChange={(e) => setSeverityFilter(e.target.value)}
              className="w-full bg-[#030712] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-all font-mono cursor-pointer"
            >
              <option value="ALL">All Severities</option>
              <option value="CRITICAL">🔴 Critical Priority</option>
              <option value="HIGH">🟠 High Priority</option>
              <option value="MEDIUM">🟡 Medium Priority</option>
              <option value="LOW">🟢 Low Priority</option>
            </select>
          </div>

          {/* Category Dropdown Filter */}
          <div>
            <select
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
              className="w-full bg-[#030712] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-all font-mono cursor-pointer"
            >
              <option value="ALL">All Waste Types</option>
              <option value="OVERFLOWING_BIN">🗑️ Overflowing Bins</option>
              <option value="WASTE_BURNING">🔥 Waste Burning</option>
              <option value="ROADSIDE_DUMPING">⚠️ Roadside Dumping</option>
              <option value="PLASTIC_WASTE">📦 Plastic Accumulation</option>
              <option value="CONSTRUCTION_WASTE">🏗️ Construction Debris</option>
            </select>
          </div>
        </div>

        {/* Data Table */}
        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="skeleton h-16 w-full rounded-xl"></div>
            ))}
          </div>
        ) : (
          <DataTable
            data={filteredIncidents}
            columns={columns}
            emptyMessage="No incidents match the selected search & filter criteria."
          />
        )}
      </div>
    </div>
  );
}
