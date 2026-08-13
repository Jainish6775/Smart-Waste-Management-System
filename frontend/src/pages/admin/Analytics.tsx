import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import api from '../../services/api';

export default function Analytics() {
  const [data, setData] = useState<any>({
    activeComplaints: 5,
    criticalIncidents: 2,
    predictedHotspots: 3,
    activeVehicles: 3,
    averageResponseTime: 2.4,
    resolutionRate: 94.2,
    totalIncidents: 12847,
    resolvedCount: 12100,
  });

  useEffect(() => {
    fetchAnalytics();
  }, []);

  const fetchAnalytics = async () => {
    try {
      const response = await api.get('/analytics/dashboard');
      if (response.data?.data) {
        setData(response.data.data);
      }
    } catch (err) {
      console.error('Could not fetch analytics', err);
    }
  };

  const wards = [
    { rank: 1, name: 'Market Square Ward 1', riskScore: 91, status: 'HIGH RISK', totalComplaints: 142 },
    { rank: 2, name: 'Industrial Ward 7', riskScore: 78, status: 'HIGH RISK', totalComplaints: 98 },
    { rank: 3, name: 'Station Square Ward 3', riskScore: 64, status: 'MEDIUM RISK', totalComplaints: 64 },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Municipal Analytics & Cleanliness SLA"
        subtitle="Real-time aggregation metrics, citywide SLA compliance, ward cleanliness rankings & vision verification rates"
      />

      {/* Top KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <KPICard title="Citywide Resolution Rate" value={`${data.resolutionRate || 94.2}%`} change="+3.1%" isPositive icon="🎯" subtitle="Vision Verified" accentColor="emerald" />
        <KPICard title="Avg SLA Response Time" value={`${data.averageResponseTime || 2.4} hrs`} change="-24%" isPositive icon="⚡" subtitle="Dispatch to Clean" accentColor="purple" />
        <KPICard title="Total Resolved Tickets" value={data.resolvedCount || 12100} change="+14.2%" isPositive icon="✅" subtitle="Cumulative" accentColor="indigo" />
        <KPICard title="Active Monitored Fleet" value={data.activeVehicles || 3} icon="🚛" subtitle="GPS Connected" accentColor="sky" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Ward Cleanliness Ranking */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-bold text-white font-heading">City Ward Risk & Cleanliness Ranking</h3>
            <span className="text-xs text-slate-400 font-mono">XGBoost Monitored</span>
          </div>

          <div className="space-y-3">
            {wards.map((w) => (
              <div
                key={w.rank}
                className="p-4 rounded-xl bg-slate-900/80 border border-slate-800 flex items-center justify-between gap-4"
              >
                <div className="flex items-center gap-3">
                  <span className="w-7 h-7 rounded-lg bg-emerald-500/10 border border-emerald-500/20 text-emerald-400 font-extrabold font-heading text-xs flex items-center justify-center">
                    #{w.rank}
                  </span>
                  <div>
                    <span className="text-xs font-bold text-white block">{w.name}</span>
                    <span className="text-[11px] text-slate-400 font-mono">{w.totalComplaints} total complaints processed</span>
                  </div>
                </div>

                <div className="text-right">
                  <span className="text-sm font-extrabold text-emerald-400 font-heading block">{w.riskScore}/100</span>
                  <span className="text-[10px] text-rose-400 font-bold uppercase tracking-wider">{w.status}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Waste Category Breakdown */}
        <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
          <h3 className="text-sm font-bold text-white font-heading">AI Detected Waste Distribution</h3>

          <div className="space-y-3 text-xs">
            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Overflowing Bin Spill</span>
                <span className="font-mono text-emerald-400">42%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-emerald-500 rounded-full" style={{ width: '42%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Roadside Illegal Dumping</span>
                <span className="font-mono text-amber-400">28%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-amber-500 rounded-full" style={{ width: '28%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Plastic & Packaging Pile</span>
                <span className="font-mono text-sky-400">18%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-sky-500 rounded-full" style={{ width: '18%' }}></div>
              </div>
            </div>

            <div>
              <div className="flex justify-between text-slate-300 font-semibold mb-1">
                <span>Waste Burning Hazards</span>
                <span className="font-mono text-rose-400">12%</span>
              </div>
              <div className="w-full h-2 rounded-full bg-slate-800 overflow-hidden">
                <div className="h-full bg-rose-500 rounded-full" style={{ width: '12%' }}></div>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
