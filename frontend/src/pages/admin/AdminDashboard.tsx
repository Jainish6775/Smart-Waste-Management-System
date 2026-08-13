import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { DemoControlBar } from '../../components/common/DemoControlBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Complaint } from '../../types';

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

  useEffect(() => {
    fetchDashboardData();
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
      if (list.length > 0) {
        setIncidents(list);
      } else {
        // Fallback demo list if database reset
        setIncidents([
          {
            id: '6a7d52632402e8ae60f725e4',
            incidentId: 'INC-1026',
            userId: 'citizen@nirvana.demo',
            description: 'Severe waste burning & roadside dumping near Ward 7',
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
            id: '6a7d52632402e8ae60f725e5',
            incidentId: 'INC-1024',
            userId: 'citizen@nirvana.demo',
            description: 'Overflowing garbage bin spill near main market',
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
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
          {
            id: '6a7d52632402e8ae60f725e6',
            incidentId: 'INC-1025',
            userId: 'citizen@nirvana.demo',
            description: 'Roadside dumping near station exit',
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
            createdAt: new Date(Date.now() - 7200000).toISOString(),
          },
        ]);
      }
    } finally {
      setLoading(false);
    }
  };

  const columns = [
    {
      header: 'Incident ID',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-mono font-bold text-emerald-400 font-heading">{row.incidentId}</span>
          <span className="text-[11px] text-slate-400 block font-mono">{new Date(row.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
        </div>
      ),
    },
    {
      header: 'Location & Description',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-bold text-white text-xs block">{row.description}</span>
          <span className="text-[11px] text-slate-400 font-mono">📍 {row.address}</span>
        </div>
      ),
    },
    {
      header: 'Waste Category',
      accessor: (row: Complaint) => <StatusBadge value={row.wasteCategory || row.wasteType || 'MIXED_WASTE'} type="category" />,
    },
    {
      header: 'Priority Score',
      accessor: (row: Complaint) => (
        <div className="flex items-center gap-2">
          <StatusBadge value={row.priorityLevel || (row.priorityScore >= 90 ? 'CRITICAL' : row.priorityScore >= 70 ? 'HIGH' : 'MEDIUM')} type="priority" />
          <span className="font-mono font-bold text-emerald-400 text-sm font-heading">{row.priorityScore}/100</span>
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
          to={`/admin/complaints/${row.incidentId}`}
          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all"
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
        subtitle="Real-time predictive waste intelligence, XGBoost hotspot monitoring & Google OR-Tools route optimization"
      />

      <DemoControlBar />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        <KPICard title="Active Complaints" value={analytics.activeComplaints || 5} change="8.2%" isPositive={false} icon="📋" accentColor="emerald" />
        <KPICard title="Critical Incidents" value={analytics.criticalIncidents || 2} change="Prioritized" isPositive={false} icon="🚨" accentColor="rose" />
        <KPICard title="Predicted Hotspots" value={analytics.predictedHotspots || 3} icon="🔥" subtitle="XGBoost 12h forecast" accentColor="amber" />
        <KPICard title="Active Fleet Trucks" value={analytics.activeVehicles || 3} icon="🚛" subtitle="GPS Connected" accentColor="sky" />
        <KPICard title="Avg Response Time" value={`${analytics.averageResponseTime || 2.4} hrs`} change="-18%" isPositive icon="⚡" subtitle="Citywide SLA" accentColor="purple" />
        <KPICard title="Resolution Rate" value={`${analytics.resolutionRate || 94.2}%`} change="+2.4%" isPositive icon="🎯" subtitle="Vision verified" accentColor="indigo" />
      </div>

      {/* Quick Action Navigation Panels */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/map"
          className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/50 transition-all bg-gradient-to-br from-slate-900 via-slate-900 to-emerald-950/30 group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">🗺️</span>
            <span className="text-xs font-bold text-emerald-400 font-mono group-hover:translate-x-1 transition-transform">View Map →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading">Interactive GIS Command Map</h3>
          <p className="text-slate-400 text-xs mt-1">Live Leaflet map showing vehicle locations, hotspot polygons & priority markers.</p>
        </Link>

        <Link
          to="/admin/routes"
          className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/50 transition-all bg-gradient-to-br from-slate-900 via-slate-900 to-teal-950/30 group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">🛤️</span>
            <span className="text-xs font-bold text-teal-400 font-mono group-hover:translate-x-1 transition-transform">Optimize →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading">Google OR-Tools Route Solver</h3>
          <p className="text-slate-400 text-xs mt-1">Solves vehicle routing problem (VRP) & performs dynamic re-routing for critical incidents.</p>
        </Link>

        <Link
          to="/admin/hotspots"
          className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/50 transition-all bg-gradient-to-br from-slate-900 via-slate-900 to-amber-950/30 group"
        >
          <div className="flex items-center justify-between mb-3">
            <span className="text-3xl">🔥</span>
            <span className="text-xs font-bold text-amber-400 font-mono group-hover:translate-x-1 transition-transform">Predict →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading">XGBoost Hotspot Intelligence</h3>
          <p className="text-slate-400 text-xs mt-1">Machine learning model forecasting 12-hour waste accumulation risk zones across city wards.</p>
        </Link>
      </div>

      {/* Live Incident Priority Queue */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-heading">Live Incident Priority Queue (MongoDB)</h2>
            <p className="text-slate-400 text-xs mt-0.5">Sorted by explainable priority score (0–100) & AI severity</p>
          </div>
          <Link to="/admin/complaints" className="text-xs font-bold text-emerald-400 hover:underline">
            View All Complaints →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading live incidents from MongoDB...</div>
        ) : (
          <DataTable data={incidents} columns={columns} emptyMessage="No active incidents reported in MongoDB." />
        )}
      </div>
    </div>
  );
}
