import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function CitizenDashboard() {
  const [reports, setReports] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      let res;
      try {
        res = await api.get('/complaints/my');
      } catch {
        res = await api.get('/incidents');
      }
      const list: Complaint[] = res.data?.data?.content || res.data?.data || [];
      setReports(list);
    } catch (err) {
      console.error('Could not fetch citizen reports', err);
      // Fallback initial demo records
      setReports([
        {
          id: '6a7d52632402e8ae60f725e4',
          incidentId: 'INC-1024',
          userId: 'citizen@nirvana.demo',
          description: 'Market Road Bin Overflow',
          wasteCategory: 'OVERFLOWING_BIN',
          wasteType: 'overflowing_bin',
          severity: 'CRITICAL',
          overflowLevel: 0.94,
          priorityScore: 92,
          priorityLevel: 'CRITICAL',
          location: { type: 'Point', coordinates: [72.5714, 23.0225] },
          address: 'Market Road, Ward 1',
          imageUrl: '/placeholder.jpg',
          status: 'ASSIGNED',
          createdAt: new Date().toISOString(),
        },
        {
          id: '6a7d52632402e8ae60f725e5',
          incidentId: 'INC-982',
          userId: 'citizen@nirvana.demo',
          description: 'Plastic waste pile near park entrance',
          wasteCategory: 'PLASTIC_WASTE',
          wasteType: 'plastic_waste',
          severity: 'MEDIUM',
          overflowLevel: 0.55,
          priorityScore: 48,
          priorityLevel: 'MEDIUM',
          location: { type: 'Point', coordinates: [72.58, 23.03] },
          address: 'Sector 12 Avenue',
          imageUrl: '/placeholder.jpg',
          status: 'RESOLVED',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const activeReportsCount = reports.filter(
    (r) => !['RESOLVED', 'VERIFIED', 'CLOSED'].includes(r.status)
  ).length;

  const resolvedReportsCount = reports.filter((r) =>
    ['RESOLVED', 'VERIFIED', 'CLOSED'].includes(r.status)
  ).length;

  const recentReports = reports.slice(0, 5);

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Citizen Waste Portal"
          subtitle="Report waste issues, track resolution verification & monitor community cleanliness"
        />
      </div>

      {/* KPI Cards with Staggered Animation */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="animate-fade-up stagger-1">
          <KPICard
            title="My Active Reports"
            value={loading ? '-' : activeReportsCount}
            icon="📝"
            subtitle="Awaiting pickup & resolution"
            accentColor="emerald"
          />
        </div>
        <div className="animate-fade-up stagger-2">
          <KPICard
            title="Resolved Reports"
            value={loading ? '-' : resolvedReportsCount}
            change={resolvedReportsCount > 0 ? 'Verified' : undefined}
            isPositive
            icon="✅"
            subtitle="Cleaned & verified"
            accentColor="indigo"
          />
        </div>
        <div className="animate-fade-up stagger-3">
          <KPICard
            title="Community Cleanliness"
            value={reports.length > 0 ? `${Math.round((resolvedReportsCount / (reports.length || 1)) * 100)}%` : '95%'}
            icon="🌿"
            subtitle="Resolution efficiency"
            accentColor="amber"
          />
        </div>
      </div>

      {/* Hero CTA with Animated Border */}
      <div className="animate-scale-in stagger-2 glass-panel rounded-2xl p-6 border border-emerald-500/40 bg-gradient-to-r from-emerald-950/50 via-[#0b0f19] to-[#0b0f19] flex flex-col md:flex-row items-center justify-between gap-6 shadow-2xl hover:border-emerald-500/60 transition-all duration-300 relative overflow-hidden group">
        {/* Ambient glow */}
        <div className="absolute inset-0 bg-gradient-to-r from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500 pointer-events-none"></div>

        <div className="relative z-10">
          <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30 inline-flex items-center gap-1.5">
            <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
            Smart City Citizen Action
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-2 font-heading">Spotted Garbage or Waste Overflow?</h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl font-medium leading-relaxed">
            Upload a photo with automatic GPS positioning. Our AI model analyzes waste severity instantly and dispatches nearby trucks.
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="btn-emerald-glow px-6 py-3.5 rounded-xl text-white font-extrabold text-sm shadow-lg flex items-center gap-2 whitespace-nowrap relative z-10"
        >
          <span>📸 Report Waste Issue</span>
          <span>→</span>
        </Link>
      </div>

      {/* My Reports List with Staggered Row Entrances */}
      <div className="animate-fade-up stagger-3 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Recent Waste Reports
          </h2>
          <Link to="/citizen/reports" className="text-xs font-bold text-emerald-400 hover:underline hover:text-emerald-300 transition-colors">
            View All Reports →
          </Link>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">
            Loading recent reports...
          </div>
        ) : recentReports.length === 0 ? (
          <div className="text-center py-8 text-slate-400 text-xs">
            No waste reports yet.{' '}
            <Link to="/citizen/report" className="text-emerald-400 font-bold hover:underline">
              Submit your first report
            </Link>
          </div>
        ) : (
          <div className="space-y-3">
            {recentReports.map((report, idx) => (
              <div
                key={report.id || report.incidentId}
                className={`animate-slide-left stagger-${idx + 3} interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
              >
                <div className="flex items-start gap-3">
                  {report.imageUrl && report.imageUrl !== '/placeholder.jpg' ? (
                    <img
                      src={report.imageUrl}
                      alt="Waste Evidence"
                      className="w-10 h-10 rounded-xl object-cover border border-slate-700 shrink-0"
                      onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/placeholder.jpg'; }}
                    />
                  ) : (
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xl flex items-center justify-center text-emerald-400 font-bold shrink-0 shadow-sm shadow-emerald-950 group-hover:scale-110 transition-transform">
                      🗑️
                    </div>
                  )}
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-emerald-400 text-sm">
                        {report.incidentId || report.id}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        • {new Date(report.createdAt).toLocaleDateString()}
                      </span>
                    </div>
                    <div className="text-sm font-bold text-white mt-0.5">{report.description}</div>
                    <div className="text-xs text-slate-400 font-medium mt-0.5 flex items-center gap-1 font-mono">
                      📍 {report.address || 'Smart City Zone'}
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3">
                  <StatusBadge value={report.wasteCategory || report.wasteType || 'MIXED_WASTE'} type="category" />
                  <StatusBadge value={report.status} type="status" />
                  <Link
                    to={`/citizen/reports/${report.id || report.incidentId}`}
                    className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all hover:scale-105 hover:shadow-md"
                  >
                    Track →
                  </Link>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
