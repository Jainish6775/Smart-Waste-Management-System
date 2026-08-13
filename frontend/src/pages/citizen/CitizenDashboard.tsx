import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import { Link } from 'react-router-dom';

export default function CitizenDashboard() {
  const userReports = [
    {
      id: 'INC-1024',
      date: 'Today, 09:15 AM',
      category: 'OVERFLOWING_BIN',
      location: 'Market Road, Ward 1',
      priority: 'CRITICAL',
      status: 'ASSIGNED',
      aiConfidence: '94%',
    },
    {
      id: 'INC-982',
      date: 'Yesterday, 04:30 PM',
      category: 'PLASTIC_WASTE',
      location: 'Sector 12 Avenue',
      priority: 'MEDIUM',
      status: 'RESOLVED',
      aiConfidence: '91%',
    },
    {
      id: 'INC-940',
      date: 'Aug 10, 2026',
      category: 'MIXED_WASTE',
      location: 'Ward 7 Main Gate',
      priority: 'HIGH',
      status: 'VERIFIED',
      aiConfidence: '89%',
    },
  ];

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
        <div className="animate-fade-up stagger-1"><KPICard title="My Active Reports" value={1} icon="📝" subtitle="Awaiting collection" accentColor="emerald" /></div>
        <div className="animate-fade-up stagger-2"><KPICard title="Resolved Reports" value={12} change="100%" isPositive icon="✅" subtitle="Verified clean" accentColor="indigo" /></div>
        <div className="animate-fade-up stagger-3"><KPICard title="Nearby Issues" value={5} icon="🗺️" subtitle="Within 2km" accentColor="amber" /></div>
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

        <div className="space-y-3">
          {userReports.map((report, idx) => (
            <div
              key={report.id}
              className={`animate-slide-left stagger-${idx + 3} interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800/80 flex flex-col sm:flex-row sm:items-center justify-between gap-4`}
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 text-xl flex items-center justify-center text-emerald-400 font-bold shrink-0 shadow-sm shadow-emerald-950 group-hover:scale-110 transition-transform">
                  🗑️
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-400 text-sm">{report.id}</span>
                    <span className="text-xs text-slate-400 font-medium">• {report.date}</span>
                  </div>
                  <div className="text-sm font-bold text-white mt-0.5">{report.location}</div>
                  <div className="text-xs text-slate-400 font-medium mt-0.5 flex items-center gap-1">
                    <span className="w-1 h-1 rounded-full bg-indigo-400"></span>
                    AI Confidence: <span className="text-indigo-400 font-bold">{report.aiConfidence}</span>
                  </div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge value={report.category} type="category" />
                <StatusBadge value={report.status} type="status" />
                <Link
                  to={`/citizen/reports/${report.id}`}
                  className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-bold border border-slate-700 transition-all hover:scale-105 hover:shadow-md"
                >
                  Track →
                </Link>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
