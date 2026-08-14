import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';

export default function DriverHistory() {
  const [filter, setFilter] = useState('ALL');

  const historyItems = [
    {
      id: 'INC-1020',
      description: 'Overflowing market bin and cardboard packaging waste',
      address: 'Market Yard Gate 2, Ward 1',
      category: 'OVERFLOWING_BIN',
      completedAt: 'Today, 09:30 AM',
      weightKg: 850,
      beforeImage: '/uploads/placeholder.jpg',
      afterImage: '/uploads/placeholder.jpg',
      verificationStatus: 'AUTOMATED_VERIFIED',
      confidence: 96,
      clearingRate: '92% ➔ 4%',
    },
    {
      id: 'INC-1018',
      description: 'Roadside garbage dump near flyover pillar 14',
      address: 'Ring Road Flyover, Ward 4',
      category: 'ROADSIDE_DUMPING',
      completedAt: 'Yesterday, 04:15 PM',
      weightKg: 1200,
      beforeImage: '/uploads/placeholder.jpg',
      afterImage: '/uploads/placeholder.jpg',
      verificationStatus: 'AUTOMATED_VERIFIED',
      confidence: 94,
      clearingRate: '86% ➔ 6%',
    },
    {
      id: 'INC-994',
      description: 'Plastic packaging & beverage bottle waste near stadium',
      address: 'Sports Complex Main Road, Ward 2',
      category: 'PLASTIC_WASTE',
      completedAt: 'Yesterday, 11:20 AM',
      weightKg: 450,
      beforeImage: '/uploads/placeholder.jpg',
      afterImage: '/uploads/placeholder.jpg',
      verificationStatus: 'OFFICER_APPROVED',
      confidence: 98,
      clearingRate: '78% ➔ 2%',
    },
    {
      id: 'INC-982',
      description: 'Severe roadside litter pile near public park entrance',
      address: 'Sector 12 Avenue',
      category: 'ROADSIDE_DUMPING',
      completedAt: '2 days ago',
      weightKg: 950,
      beforeImage: '/uploads/placeholder.jpg',
      afterImage: '/uploads/placeholder.jpg',
      verificationStatus: 'AUTOMATED_VERIFIED',
      confidence: 95,
      clearingRate: '88% ➔ 3%',
    },
  ];

  const filtered = filter === 'ALL' ? historyItems : historyItems.filter((h) => h.category === filter);

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <HeaderBar
        title="Collection Logs & Verified History"
        subtitle="Completed waste collection tickets for Vehicle T101 — Computer Vision verified before/after evidence records"
      />

      {/* Driver Performance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="animate-fade-up stagger-1">
          <KPICard title="Total Completed" value="48 Stops" icon="✅" subtitle="This Month" accentColor="emerald" />
        </div>
        <div className="animate-fade-up stagger-2">
          <KPICard title="Waste Collected" value="28,400 kg" icon="⚖️" subtitle="Delivered to Depot" accentColor="sky" />
        </div>
        <div className="animate-fade-up stagger-3">
          <KPICard title="AI Vision Pass" value="98.2%" change="+1.4%" isPositive={true} icon="🎯" subtitle="First-attempt verify" accentColor="indigo" />
        </div>
        <div className="animate-fade-up stagger-4">
          <KPICard title="Eco Karma" value="920 pts" change="Gold Tier" isPositive={true} icon="🏆" subtitle="Driver rating" accentColor="amber" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 glass-panel p-4 rounded-xl border border-slate-800 shadow-xl">
        <span className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-wider">Filter Category:</span>
        {['ALL', 'OVERFLOWING_BIN', 'ROADSIDE_DUMPING', 'PLASTIC_WASTE'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilter(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-all cursor-pointer ${
              filter === cat
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40'
                : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            {cat.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      {/* History Cards */}
      <div className="space-y-4">
        {filtered.map((item, idx) => (
          <div
            key={item.id}
            className={`animate-fade-up stagger-${idx + 2} glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl hover:border-slate-700 transition-all`}
          >
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
              <div>
                <div className="flex items-center gap-2">
                  <span className="font-mono font-extrabold text-emerald-400 text-base">{item.id}</span>
                  <StatusBadge value={item.category} type="category" />
                  <span className="text-xs text-slate-400 font-mono">🕒 {item.completedAt}</span>
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{item.description}</h3>
                <p className="text-xs text-slate-400 font-mono">📍 {item.address}</p>
              </div>

              <div className="flex items-center gap-3">
                <span className="font-mono font-extrabold text-white text-sm bg-[#030712] px-3 py-1.5 rounded-xl border border-slate-800">
                  ⚖️ {item.weightKg} kg
                </span>
                <span className="text-xs font-bold px-2.5 py-1 rounded-lg bg-emerald-500/15 text-emerald-400 border border-emerald-500/30 flex items-center gap-1">
                  <span>✓</span>
                  <span>{item.verificationStatus}</span>
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
              <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                <span className="text-slate-400 font-semibold block mb-1">Before / After Evidence</span>
                <span className="font-mono font-bold text-emerald-400">Clearing: {item.clearingRate}</span>
              </div>
              <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                <span className="text-slate-400 font-semibold block mb-1">AI Vision Confidence</span>
                <span className="font-mono font-bold text-white">{item.confidence}% Match</span>
              </div>
              <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                <span className="text-slate-400 font-semibold block mb-1">Assigned Fleet</span>
                <span className="font-mono font-bold text-sky-400">Vehicle T101 (Compactor)</span>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
