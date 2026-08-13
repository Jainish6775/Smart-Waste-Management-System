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
      <HeaderBar
        title="Citizen Waste Portal"
        subtitle="Report waste issues, track resolution verification & monitor community cleanliness"
      />

      {/* KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <KPICard title="My Active Reports" value="1" icon="📝" subtitle="Awaiting collection" accentColor="emerald" />
        <KPICard title="My Resolved Reports" value="12" change="100%" isPositive icon="✅" subtitle="Verified clean" accentColor="indigo" />
        <KPICard title="Nearby Waste Issues" value="5" icon="🗺️" subtitle="Within 2km radius" accentColor="amber" />
      </div>

      {/* Quick Action & Hero CTA */}
      <div className="glass-panel rounded-2xl p-6 border border-emerald-500/30 bg-gradient-to-r from-emerald-950/40 via-slate-900 to-slate-900 flex flex-col md:flex-row items-center justify-between gap-6">
        <div>
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/20">
            Smart City Citizen Action
          </span>
          <h2 className="text-2xl font-extrabold text-white mt-2 font-heading">Spotted Garbage or Waste Overflow?</h2>
          <p className="text-slate-300 text-sm mt-1 max-w-xl">
            Upload a photo with automatic GPS positioning. Our AI model analyzes waste severity instantly and dispatches nearby trucks.
          </p>
        </div>

        <Link
          to="/citizen/report"
          className="px-6 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all transform hover:-translate-y-0.5 whitespace-nowrap flex items-center gap-2"
        >
          <span>📸 Report Waste Issue</span>
          <span>→</span>
        </Link>
      </div>

      {/* My Reports List */}
      <div className="glass-panel rounded-2xl p-6 border border-slate-800">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-lg font-bold text-white font-heading">Recent Waste Reports</h2>
          <Link to="/citizen/reports" className="text-xs font-semibold text-emerald-400 hover:underline">
            View All Reports →
          </Link>
        </div>

        <div className="space-y-3">
          {userReports.map((report) => (
            <div
              key={report.id}
              className="p-4 rounded-xl bg-slate-900/70 border border-slate-800 hover:border-slate-700 transition-colors flex flex-col sm:flex-row sm:items-center justify-between gap-4"
            >
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 text-xl flex items-center justify-center text-emerald-400 font-bold shrink-0">
                  🗑️
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-bold text-emerald-400 text-sm">{report.id}</span>
                    <span className="text-xs text-slate-400">• {report.date}</span>
                  </div>
                  <div className="text-sm font-semibold text-white mt-0.5">{report.location}</div>
                  <div className="text-xs text-slate-400 mt-0.5">AI Confidence: {report.aiConfidence}</div>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <StatusBadge value={report.category} type="category" />
                <StatusBadge value={report.status} type="status" />
                <Link
                  to={`/citizen/report/${report.id}`}
                  className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-200 text-xs font-semibold border border-slate-700 transition-colors"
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
