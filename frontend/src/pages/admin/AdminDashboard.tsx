import { useEffect, useState, useMemo } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { DemoControlBar } from '../../components/common/DemoControlBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Complaint } from '../../types';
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
  const [loading, setLoading] = useState(true);
  const [timeframe, setTimeframe] = useState<'24h' | '7d' | '30d'>('24h');
  const [searchQuery, setSearchQuery] = useState('');
  const [severityFilter, setSeverityFilter] = useState('ALL');
  const [categoryFilter, setCategoryFilter] = useState('ALL');
  const [lastSyncTime, setLastSyncTime] = useState<Date>(new Date());
  const [isRefreshing, setIsRefreshing] = useState(false);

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
      const [analyticsRes, incidentsRes] = await Promise.all([
        api.get('/analytics/dashboard').catch(() => null),
        api.get('/incidents').catch(() => null),
      ]);

      if (analyticsRes?.data?.data) {
        setAnalytics(analyticsRes.data.data);
      }

      const list = incidentsRes?.data?.data?.content || incidentsRes?.data?.data || [];
      setIncidents(list);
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
            {new Date(row.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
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
            {row.priorityScore}/100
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
    <div className="space-y-6">
      {/* Top Header with Live Stream Status and Sync Trigger */}
      <div className="animate-fade-up flex flex-col md:flex-row md:items-center md:justify-between gap-4">
        <HeaderBar
          title="Municipal Command Center"
          subtitle="Real-time predictive waste intelligence, XGBoost hotspot monitoring & Google OR-Tools route optimization"
        />

        <div className="flex items-center gap-3 self-start md:self-auto shrink-0">
          <div className="flex items-center gap-2 px-3 py-1.5 rounded-xl bg-[#0b0f19]/90 border border-slate-800 text-xs">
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
            className="flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all hover:scale-105 active:scale-95 disabled:opacity-50"
            title="Refresh Live Telemetry"
          >
            <span className={isRefreshing ? 'animate-spin inline-block' : 'inline-block'}>🔄</span>
            <span>Refresh</span>
          </button>
        </div>
      </div>

      <div className="animate-fade-up stagger-1">
        <DemoControlBar />
      </div>

      {/* Top KPI Metric Cards */}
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
            value: analytics.activeVehicles || 3,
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

      {/* Primary Visual Analytics Section: Area Trend + Category Donut */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Left (2/3 Col): Waste Generation vs. Collection Trend Area Chart */}
        <div className="lg:col-span-2 animate-slide-left stagger-2 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between">
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
            <div>
              <div className="flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                <h3 className="text-base font-bold text-white font-heading">
                  Waste Influx & Collection Velocity
                </h3>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">
                Comparing reported accumulation tonnage vs. active fleet clearance
              </p>
            </div>

            {/* Timeframe Filter Pills */}
            <div className="flex items-center gap-1 bg-[#030712] p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
              {(['24h', '7d', '30d'] as const).map((t) => (
                <button
                  key={t}
                  onClick={() => setTimeframe(t)}
                  className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                    timeframe === t
                      ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-extrabold'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                  }`}
                >
                  {t === '24h' ? '24 Hours' : t === '7d' ? '7 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>

          {/* Area Chart Container */}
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

          <div className="flex items-center justify-between pt-4 mt-2 border-t border-slate-800/80 text-xs text-slate-400 font-mono">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Reported Inflow
              </span>
              <span className="flex items-center gap-1.5">
                <span className="w-2.5 h-2.5 rounded-full bg-sky-400"></span> Fleet Clearance
              </span>
            </div>
            <span className="text-emerald-400 font-bold">⚡ Net Clearance Efficiency: 96.8%</span>
          </div>
        </div>

        {/* Right (1/3 Col): Incident Category Breakdown Donut */}
        <div className="animate-slide-right stagger-3 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
                Category Breakdown
              </h3>
              <span className="text-[11px] font-mono text-emerald-400 font-bold bg-emerald-500/10 px-2 py-0.5 rounded border border-emerald-500/20">
                AI Vision
              </span>
            </div>
            <p className="text-slate-400 text-xs">Distribution by detected waste hazard type</p>
          </div>

          {/* Donut Chart with Centered Total Badge */}
          <div className="relative h-[200px] w-full my-2 flex items-center justify-center">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={CATEGORY_DATA}
                  cx="50%"
                  cy="50%"
                  innerRadius={58}
                  outerRadius={82}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {CATEGORY_DATA.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} stroke="#0b0f19" strokeWidth={2} />
                  ))}
                </Pie>
                <Tooltip
                  formatter={(val: any) => [`${val}% of total`, 'Frequency']}
                  contentStyle={{
                    backgroundColor: '#0b0f19',
                    borderColor: '#334155',
                    borderRadius: '12px',
                    color: '#fff',
                    fontSize: '12px',
                  }}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-2xl font-black text-white font-heading">100%</span>
              <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider">Categorized</span>
            </div>
          </div>

          {/* Category Legend Badges */}
          <div className="space-y-2 text-xs font-mono">
            {CATEGORY_DATA.slice(0, 4).map((item) => (
              <div key={item.name} className="flex items-center justify-between text-slate-300">
                <div className="flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: item.color }}></span>
                  <span className="text-xs truncate max-w-[130px] text-slate-300">{item.name}</span>
                </div>
                <div className="flex items-center gap-2 font-bold">
                  <span className="text-white">{item.value}%</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Secondary Analytics Grid: Ward Distribution Bar Chart + SLA Performance Matrix */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Ward Distribution Bar Chart */}
        <div className="lg:col-span-2 animate-slide-left stagger-4 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                <span className="w-2.5 h-2.5 rounded-full bg-teal-400"></span>
                Ward-Wise Incident & Fleet Distribution
              </h3>
              <p className="text-slate-400 text-xs mt-0.5">
                Comparison of reported incidents, resolved cases, and active vehicle allocations
              </p>
            </div>
            <span className="text-xs text-slate-400 font-mono hidden sm:inline-block">5 Wards Active</span>
          </div>

          <div className="h-[240px] w-full">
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
        </div>

        {/* SLA & Real-time AI Performance Stats */}
        <div className="animate-slide-right stagger-4 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between">
          <div>
            <h3 className="text-base font-bold text-white font-heading flex items-center gap-2 mb-1">
              <span className="w-2.5 h-2.5 rounded-full bg-purple-400 animate-pulse"></span>
              SLA & AI Telemetry
            </h3>
            <p className="text-slate-400 text-xs">Autonomous pipeline response efficiency</p>
          </div>

          <div className="space-y-3.5 my-3">
            <div className="p-3 rounded-xl bg-[#030712]/70 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium">Critical SLA Target (&lt; 2h)</span>
                <span className="text-emerald-400 font-mono font-bold">1.2 hrs (Achieved)</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '85%' }}></div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/70 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium">AI Computer Vision Confidence</span>
                <span className="text-indigo-400 font-mono font-bold">96.4% (YOLOv8 + ResNet)</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-indigo-500 rounded-full" style={{ width: '96%' }}></div>
              </div>
            </div>

            <div className="p-3 rounded-xl bg-[#030712]/70 border border-slate-800/80">
              <div className="flex items-center justify-between text-xs mb-1">
                <span className="text-slate-300 font-medium">OR-Tools Route Optimization</span>
                <span className="text-teal-400 font-mono font-bold">+22.4% Fuel Saved</span>
              </div>
              <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-teal-500 rounded-full" style={{ width: '78%' }}></div>
              </div>
            </div>
          </div>

          <div className="pt-3 border-t border-slate-800/80 flex items-center justify-between text-xs font-mono">
            <span className="text-slate-400">Carbon Offset:</span>
            <span className="text-emerald-400 font-extrabold">🌱 4.2 Tons CO₂ / mo</span>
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
                className="absolute right-3 top-2 text-xs text-slate-400 hover:text-white"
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
              className="w-full bg-[#030712] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-all font-mono"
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
              className="w-full bg-[#030712] border border-slate-800 rounded-xl px-3.5 py-2 text-xs text-slate-300 focus:outline-none focus:border-emerald-500 transition-all font-mono"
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
