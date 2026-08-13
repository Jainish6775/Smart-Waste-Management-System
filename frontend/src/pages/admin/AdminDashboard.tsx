import { HeaderBar } from '../../components/common/HeaderBar';
import { DemoControlBar } from '../../components/common/DemoControlBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  // Demo Incident Table Data
  const recentIncidents = [
    {
      id: 'INC-1024',
      location: 'Market Road, Ward 1',
      category: 'OVERFLOWING_BIN',
      priorityScore: 92,
      priorityLevel: 'CRITICAL',
      reports: 18,
      status: 'REPORTED',
      aiSeverity: 'HIGH (92%)',
    },
    {
      id: 'INC-1025',
      location: 'Station Road, Ward 3',
      category: 'ROADSIDE_DUMPING',
      priorityScore: 84,
      priorityLevel: 'HIGH',
      reports: 7,
      status: 'ASSIGNED',
      aiSeverity: 'HIGH (84%)',
    },
    {
      id: 'INC-1026',
      location: 'Ward 7 Center',
      category: 'WASTE_BURNING',
      priorityScore: 96,
      priorityLevel: 'CRITICAL',
      reports: 24,
      status: 'IN_PROGRESS',
      aiSeverity: 'CRITICAL (96%)',
    },
    {
      id: 'INC-1027',
      location: 'Sector 12 Avenue',
      category: 'MIXED_WASTE',
      priorityScore: 54,
      priorityLevel: 'MEDIUM',
      reports: 3,
      status: 'COLLECTED',
      aiSeverity: 'MEDIUM (54%)',
    },
    {
      id: 'INC-1028',
      location: 'Industrial Area Gate 2',
      category: 'CONSTRUCTION_WASTE',
      priorityScore: 78,
      priorityLevel: 'HIGH',
      reports: 11,
      status: 'VERIFYING',
      aiSeverity: 'HIGH (78%)',
    },
  ];

  const columns = [
    { header: 'Incident ID', accessor: (row: typeof recentIncidents[0]) => <span className="font-mono text-emerald-400 font-bold">{row.id}</span> },
    { header: 'Location', accessor: 'location' as const },
    { header: 'Category', accessor: (row: typeof recentIncidents[0]) => <StatusBadge value={row.category} type="category" /> },
    {
      header: 'Priority Score',
      accessor: (row: typeof recentIncidents[0]) => (
        <div className="flex items-center gap-2">
          <span className="font-bold text-white text-base">{row.priorityScore}</span>
          <StatusBadge value={row.priorityLevel} type="priority" />
        </div>
      ),
    },
    { header: 'Reports', accessor: (row: typeof recentIncidents[0]) => <span className="text-slate-300 font-semibold">{row.reports} citizen reports</span> },
    { header: 'Status', accessor: (row: typeof recentIncidents[0]) => <StatusBadge value={row.status} type="status" /> },
    {
      header: 'Action',
      accessor: (row: typeof recentIncidents[0]) => (
        <Link
          to={`/admin/complaints/${row.id}`}
          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-semibold transition-colors"
        >
          Inspect →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Municipal Command Center"
        subtitle="Real-time predictive waste intelligence, hotspot monitoring & route optimization"
      />

      <DemoControlBar />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <KPICard title="Active Complaints" value="47" change="8.2%" isPositive={false} icon="📋" accentColor="emerald" />
        <KPICard title="Critical Incidents" value="5" icon="🚨" subtitle="Needs immediate collection" accentColor="rose" />
        <KPICard title="Predicted Hotspots" value="7" icon="🔥" subtitle="Next 12h forecast" accentColor="amber" />
        <KPICard title="Active Vehicles" value="12" icon="🚛" subtitle="GPS tracked fleet" accentColor="sky" />
        <KPICard title="Avg Response" value="2.4h" change="18%" isPositive icon="⚡" subtitle="Resolution velocity" accentColor="purple" />
        <KPICard title="Resolution Rate" value="94.2%" change="2.1%" isPositive icon="✅" subtitle="Verified clearing" accentColor="indigo" />
      </div>

      {/* Main Command Split Layout */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Interactive Map Preview Box (2 Cols) */}
        <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between min-h-[420px]">
          <div className="flex items-center justify-between mb-4">
            <div>
              <h2 className="text-lg font-bold text-white font-heading">Interactive City GIS Map</h2>
              <p className="text-xs text-slate-400">Live vehicle locations, incident clusters & predicted hotspot overlays</p>
            </div>
            <Link
              to="/admin/map"
              className="px-3.5 py-1.5 text-xs font-semibold rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white transition-colors flex items-center gap-1.5 shadow-md shadow-emerald-950"
            >
              <span>Fullscreen Map</span>
              <span>↗</span>
            </Link>
          </div>

          {/* Map Simulation Container */}
          <div className="relative flex-1 bg-slate-950/80 rounded-xl border border-slate-800 overflow-hidden flex items-center justify-center p-6 text-center">
            {/* Background Grid Pattern */}
            <div className="absolute inset-0 bg-[radial-gradient(#334155_1px,transparent_1px)] [background-size:16px_16px] opacity-20 pointer-events-none"></div>

            {/* Map Markers Preview */}
            <div className="relative z-10 space-y-4 max-w-md">
              <div className="inline-flex items-center gap-3 px-4 py-2 rounded-xl bg-slate-900/90 border border-slate-700 text-slate-200 text-xs font-medium shadow-xl">
                <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
                <span>Ahmedabad City GIS Layer Active (72.57°E, 23.02°N)</span>
              </div>
              <div className="flex flex-wrap justify-center gap-2 text-xs">
                <span className="px-2.5 py-1 rounded bg-rose-500/20 text-rose-400 border border-rose-500/30">🔴 5 Critical Incidents</span>
                <span className="px-2.5 py-1 rounded bg-amber-500/20 text-amber-400 border border-amber-500/30">🟡 7 Hotspots</span>
                <span className="px-2.5 py-1 rounded bg-sky-500/20 text-sky-400 border border-sky-500/30">🚛 12 Tracked Trucks</span>
              </div>
              <p className="text-xs text-slate-500">OpenStreetMap + Leaflet GIS layer loaded. Full controls available on Map page.</p>
            </div>
          </div>
        </div>

        {/* Critical Action Panel (1 Col) */}
        <div className="glass-panel rounded-2xl p-6 border border-slate-800 flex flex-col justify-between">
          <div>
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-bold text-white font-heading">Route Intelligence</h2>
              <span className="demo-badge">OR-Tools Engine</span>
            </div>

            <div className="space-y-4">
              <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-semibold text-slate-300">Fleet Status</span>
                  <span className="text-xs font-mono font-bold text-emerald-400">12 Active Vehicles</span>
                </div>
                <div className="w-full bg-slate-800 h-2 rounded-full overflow-hidden">
                  <div className="bg-gradient-to-r from-emerald-500 to-teal-400 h-full w-[72%]"></div>
                </div>
                <div className="flex justify-between text-[11px] text-slate-400 mt-2">
                  <span>Capacity: 72% Used</span>
                  <span>Avg Stop Time: 8 min</span>
                </div>
              </div>

              <div className="p-4 rounded-xl bg-slate-900/80 border border-rose-500/30">
                <div className="flex items-center justify-between mb-1">
                  <span className="text-xs font-bold text-rose-400">🚨 Alert: New Critical Report</span>
                  <span className="text-[10px] font-mono text-slate-400">INC-1026</span>
                </div>
                <p className="text-xs text-slate-300 mt-1">Priority 96 detected in Ward 7. Auto re-optimization recommended.</p>
                <Link
                  to="/admin/routes"
                  className="mt-3 block w-full text-center py-2 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40 text-xs font-bold transition-all"
                >
                  ⚡ Trigger Route Re-Optimization
                </Link>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 mt-6">
            <Link
              to="/admin/routes"
              className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-emerald-950 transition-all"
            >
              <span>Open Optimization Console</span>
              <span>→</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Critical Complaints Table */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">High Priority Incidents</h2>
            <p className="text-xs text-slate-400">Ranked by explainable AI priority engine (0–100 scale)</p>
          </div>
          <Link to="/admin/complaints" className="text-xs font-semibold text-emerald-400 hover:underline">
            View All Complaints →
          </Link>
        </div>

        <DataTable columns={columns} data={recentIncidents} />
      </div>
    </div>
  );
}
