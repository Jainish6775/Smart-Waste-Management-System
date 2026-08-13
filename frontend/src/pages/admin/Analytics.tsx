import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';

export default function Analytics() {
  const categories = [
    { cat: 'Overflowing Bins', pct: 45, color: 'bg-emerald-500' },
    { cat: 'Roadside Dumping', pct: 30, color: 'bg-teal-400' },
    { cat: 'Plastic Accumulation', pct: 15, color: 'bg-amber-400' },
    { cat: 'Waste Burning', pct: 10, color: 'bg-rose-400' },
  ];

  const slaItems = [
    { label: 'Critical (>90 Priority)', time: '1.2 hrs', status: 'Optimal', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    { label: 'High Priority (70–89)', time: '2.8 hrs', status: 'Optimal', color: 'text-emerald-400', bg: 'bg-emerald-500/10', border: 'border-emerald-500/30' },
    { label: 'Medium Priority (40–69)', time: '5.4 hrs', status: 'Normal', color: 'text-amber-400', bg: 'bg-amber-500/10', border: 'border-amber-500/30' },
    { label: 'Low Priority (<40)', time: '12.0 hrs', status: 'Normal', color: 'text-slate-400', bg: 'bg-slate-500/10', border: 'border-slate-500/30' },
  ];

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Municipal Analytics & Intelligence"
          subtitle="Performance metrics, AI accuracy trends & waste reduction insights"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        {[
          { title: 'Total Complaints', value: '12,847', change: '12.4%', isPositive: true, icon: '📋', accentColor: 'emerald' as const },
          { title: 'AI Vision Accuracy', value: '94.2%', change: '2.1%', isPositive: true, icon: '🤖', accentColor: 'indigo' as const },
          { title: 'Fuel Saved (VRP)', value: '1,840 L', change: '18.5%', isPositive: true, icon: '⛽', accentColor: 'amber' as const },
          { title: 'CO2 Reduction', value: '4.2 Tons', change: '15%', isPositive: true, icon: '🌱', accentColor: 'emerald' as const },
        ].map((kpi, idx) => (
          <div key={kpi.title} className={`animate-fade-up stagger-${idx + 1}`}>
            <KPICard {...kpi} />
          </div>
        ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Complaint Trends with Animated Progress Bars */}
        <div className="animate-slide-left stagger-3 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
            Complaint Trends by Category
          </h3>
          <div className="space-y-4 text-xs">
            {categories.map((item, idx) => (
              <div key={item.cat} className={`space-y-1.5 animate-fade-up stagger-${idx + 2}`}>
                <div className="flex justify-between font-semibold text-slate-300">
                  <span className="hover:text-white transition-colors">{item.cat}</span>
                  <span className="font-mono text-emerald-400 font-extrabold">{item.pct}%</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
                  <div
                    className={`h-full ${item.color} rounded-full animate-progress shadow-sm`}
                    style={{ width: `${item.pct}%` }}
                  ></div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* SLA Resolution Time with Interactive Row Hover */}
        <div className="animate-slide-right stagger-4 glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
          <h3 className="text-sm font-bold text-white font-heading flex items-center gap-2">
            <span className="w-2 h-2 rounded-full bg-sky-400 animate-pulse"></span>
            SLA Resolution Time Breakdown
          </h3>
          <div className="space-y-3 text-xs">
            {slaItems.map((sla, idx) => (
              <div
                key={sla.label}
                className={`animate-fade-up stagger-${idx + 3} interactive-row p-4 rounded-xl bg-[#030712]/80 border border-slate-800 flex justify-between items-center cursor-default`}
              >
                <span className="font-bold text-slate-300">{sla.label}</span>
                <div className="text-right flex items-center gap-3">
                  <span className={`text-[10px] uppercase font-bold px-2 py-0.5 rounded border ${sla.bg} ${sla.color} ${sla.border}`}>
                    {sla.status}
                  </span>
                  <span className="font-mono font-extrabold text-emerald-400 text-base">{sla.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
