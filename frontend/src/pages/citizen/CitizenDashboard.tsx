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

    const handleLiveUpdate = () => {
      fetchDashboardData();
    };

    window.addEventListener('waste:incident_update', handleLiveUpdate);
    return () => window.removeEventListener('waste:incident_update', handleLiveUpdate);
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

  // Gamification Metrics
  const pointsEarned = reports.length * 50 + resolvedReportsCount * 100;
  const badgeTier = pointsEarned >= 500 ? 'Gold Eco-Hero' : pointsEarned >= 200 ? 'Silver Guardian' : pointsEarned >= 50 ? 'Bronze Activist' : 'Citizen Scout';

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
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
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
            title="Eco-Points"
            value={loading ? '-' : `${pointsEarned} pts`}
            icon="🌟"
            subtitle={badgeTier}
            accentColor="amber"
          />
        </div>
        <div className="animate-fade-up stagger-4">
          <KPICard
            title="Community Cleanliness"
            value={reports.length > 0 ? `${Math.round((resolvedReportsCount / (reports.length || 1)) * 100)}%` : '95%'}
            icon="🌿"
            subtitle="Ward resolution rate"
            accentColor="emerald"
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

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* My Reports List */}
        <div className="lg:col-span-2 animate-fade-up stagger-3 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex justify-between items-center border-b border-slate-800 pb-4">
            <div>
              <h3 className="font-extrabold text-white text-base font-heading flex items-center gap-2">
                <span>📋</span> Recent Waste Reports
              </h3>
              <p className="text-xs text-slate-400 mt-0.5">Live status of your submitted incidents</p>
            </div>
            <Link
              to="/citizen/reports"
              className="text-xs font-bold text-emerald-400 hover:text-emerald-300 transition-colors flex items-center gap-1"
            >
              <span>View All</span>
              <span>→</span>
            </Link>
          </div>

          {loading ? (
            <div className="text-center py-10 text-slate-400 text-xs font-semibold">
              Loading recent reports...
            </div>
          ) : recentReports.length === 0 ? (
            <div className="text-center py-12 space-y-3">
              <span className="text-4xl block">✨</span>
              <p className="text-slate-300 font-bold text-sm">No incidents reported yet</p>
              <p className="text-slate-500 text-xs max-w-sm mx-auto">
                Keep your neighborhood clean! Report overflowing garbage or illegal dumping in seconds.
              </p>
              <Link
                to="/citizen/report"
                className="inline-block mt-2 px-4 py-2 rounded-xl bg-emerald-500/20 text-emerald-300 hover:bg-emerald-500/30 text-xs font-bold border border-emerald-500/40"
              >
                + Submit First Report
              </Link>
            </div>
          ) : (
            <div className="space-y-3">
              {recentReports.map((r, idx) => (
                <Link
                  key={r.id || r.incidentId}
                  to={`/citizen/reports/${r.incidentId || r.id}`}
                  className={`animate-fade-up stagger-${idx + 2} interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800 flex flex-col sm:flex-row sm:items-center justify-between gap-3 text-xs block group`}
                >
                  <div className="flex items-center gap-3">
                    <div className="w-10 h-10 rounded-xl bg-emerald-500/10 border border-emerald-500/20 flex items-center justify-center text-lg text-emerald-400 font-bold group-hover:scale-110 transition-transform">
                      📍
                    </div>
                    <div>
                      <div className="font-extrabold text-white group-hover:text-emerald-400 transition-colors">
                        {r.description || 'Waste Incident'}
                      </div>
                      <div className="text-slate-400 text-[11px] font-mono mt-0.5">
                        {r.incidentId || 'INC'} • {r.address || 'Smart City GPS'}
                      </div>
                    </div>
                  </div>
                  <div className="flex items-center gap-2 self-start sm:self-auto">
                    <StatusBadge value={r.severity || 'MEDIUM'} type="severity" />
                    <StatusBadge value={r.status || 'REPORTED'} type="status" />
                  </div>
                </Link>
              ))}
            </div>
          )}
        </div>

        {/* Eco-Reward & Citizen Gamification Card */}
        <div className="animate-fade-up stagger-4 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="font-bold text-white text-sm font-heading flex items-center gap-2">
              <span>🏆</span> Community Eco-Rank
            </h3>
            <span className="text-[10px] font-mono font-bold px-2 py-0.5 rounded bg-emerald-500/20 text-emerald-400 border border-emerald-500/30">
              {badgeTier}
            </span>
          </div>

          <div className="p-4 rounded-xl bg-gradient-to-b from-emerald-950/40 to-[#030712] border border-emerald-500/30 text-center space-y-2">
            <span className="text-3xl block">🌟</span>
            <div className="text-2xl font-extrabold text-white font-mono">{pointsEarned} pts</div>
            <p className="text-[11px] text-slate-300">
              Earn +50 pts per report and +100 pts when your report is collected and verified!
            </p>
          </div>

          <div className="space-y-2 text-xs">
            <span className="text-[11px] font-bold text-slate-400 uppercase tracking-wider block">How to earn rewards</span>
            <div className="space-y-1.5 text-slate-300 text-[11px]">
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span>📸 Photo Waste Report</span>
                <span className="font-mono text-emerald-400 font-bold">+50 pts</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span>✅ AI Verified Resolution</span>
                <span className="font-mono text-emerald-400 font-bold">+100 pts</span>
              </div>
              <div className="flex items-center justify-between p-2 rounded-lg bg-slate-900/60 border border-slate-800">
                <span>🥇 Monthly Top Reporter</span>
                <span className="font-mono text-amber-400 font-bold">Badge + Certificate</span>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
