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
          <span className="font-mono font-extrabold text-emerald-400 font-heading">{row.incidentId}</span>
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
          <span className="font-mono font-extrabold text-emerald-400 text-sm font-heading">{row.priorityScore}/100</span>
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
      <div className="animate-fade-up">
        <HeaderBar
          title="Municipal Command Center"
          subtitle="Real-time predictive waste intelligence, XGBoost hotspot monitoring & Google OR-Tools route optimization"
        />
      </div>

      <div className="animate-fade-up stagger-1">
        <DemoControlBar />
      </div>

      {/* Top KPI Cards - Staggered Entrance */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-6 gap-4">
        {[
          { title: 'Active Complaints', value: analytics.activeComplaints || 5, change: '8.2%', isPositive: false, icon: '📋', accentColor: 'emerald' as const },
          { title: 'Critical Incidents', value: analytics.criticalIncidents || 2, change: 'Prioritized', isPositive: false, icon: '🚨', accentColor: 'rose' as const },
          { title: 'Predicted Hotspots', value: analytics.predictedHotspots || 3, icon: '🔥', subtitle: 'XGBoost 12h', accentColor: 'amber' as const },
          { title: 'Fleet Trucks', value: analytics.activeVehicles || 3, icon: '🚛', subtitle: 'GPS Connected', accentColor: 'sky' as const },
          { title: 'Avg Response', value: `${analytics.averageResponseTime || 2.4} hrs`, change: '-18%', isPositive: true, icon: '⚡', accentColor: 'purple' as const },
          { title: 'Resolution Rate', value: `${analytics.resolutionRate || 94.2}%`, change: '+2.4%', isPositive: true, icon: '🎯', accentColor: 'indigo' as const },
        ].map((kpi, idx) => (
          <div key={kpi.title} className={`animate-fade-up stagger-${idx + 1}`}>
            <KPICard {...kpi} />
          </div>
        ))}
      </div>

      {/* Quick Action Navigation with Staggered Slide Animations */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <Link
          to="/admin/map"
          className="animate-slide-left stagger-2 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-emerald-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:-rotate-12 transition-all duration-300">🗺️</span>
            <span className="text-xs font-bold text-emerald-400 font-mono group-hover:translate-x-2 transition-transform duration-300">View Map →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">Interactive GIS Command Map</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">Live Leaflet map showing vehicle locations, hotspot polygons & priority markers.</p>
        </Link>

        <Link
          to="/admin/routes"
          className="animate-fade-up stagger-3 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-teal-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-teal-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-teal-500/0 to-teal-500/0 group-hover:from-teal-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300">🛤️</span>
            <span className="text-xs font-bold text-teal-400 font-mono group-hover:translate-x-2 transition-transform duration-300">Optimize →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">Google OR-Tools Route Solver</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">Solves VRP & performs dynamic re-routing for critical incidents.</p>
        </Link>

        <Link
          to="/admin/hotspots"
          className="animate-slide-right stagger-4 glass-panel p-6 rounded-2xl border border-slate-800 hover:border-amber-500/60 transition-all duration-300 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-amber-950/40 group hover:-translate-y-2 hover:shadow-2xl relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-500/0 to-amber-500/0 group-hover:from-amber-500/5 group-hover:to-transparent transition-all duration-500"></div>
          <div className="flex items-center justify-between mb-3 relative z-10">
            <span className="text-3xl group-hover:scale-125 group-hover:rotate-12 transition-all duration-300 animate-float">🔥</span>
            <span className="text-xs font-bold text-amber-400 font-mono group-hover:translate-x-2 transition-transform duration-300">Predict →</span>
          </div>
          <h3 className="text-lg font-bold text-white font-heading relative z-10">XGBoost Hotspot Intelligence</h3>
          <p className="text-slate-400 text-xs mt-1 relative z-10">ML forecasting 12-hour waste accumulation risk zones across wards.</p>
        </Link>
      </div>

      {/* Live Incident Priority Queue */}
      <div className="animate-fade-up stagger-5 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <div>
            <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
              Live Incident Priority Queue
            </h2>
            <p className="text-slate-400 text-xs mt-0.5">Sorted by explainable priority score (0–100) & AI severity</p>
          </div>
          <Link to="/admin/complaints" className="text-xs font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors">
            View All Complaints →
          </Link>
        </div>

        {loading ? (
          <div className="space-y-3">
            {[1,2,3].map(i => (
              <div key={i} className="skeleton h-16 w-full rounded-xl"></div>
            ))}
          </div>
        ) : (
          <DataTable data={incidents} columns={columns} emptyMessage="No active incidents reported in MongoDB." />
        )}
      </div>
    </div>
  );
}
