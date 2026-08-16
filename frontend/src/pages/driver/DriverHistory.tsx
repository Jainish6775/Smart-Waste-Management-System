import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function DriverHistory() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState('ALL');

  useEffect(() => {
    fetchHistory();
  }, []);

  const fetchHistory = async () => {
    setLoading(true);
    try {
      const res = await api.get('/incidents');
      const list: Complaint[] = res.data?.data?.content || res.data?.data || [];
      const resolved = list.filter((i) => ['RESOLVED', 'VERIFIED', 'CLOSED', 'COLLECTED'].includes(i.status));
      setIncidents(resolved);
    } catch (err) {
      console.error('Could not fetch driver history', err);
    } finally {
      setLoading(false);
    }
  };

  const filtered = filter === 'ALL' 
    ? incidents 
    : incidents.filter((h) => (h.wasteCategory || h.wasteType) === filter);

  const totalWasteEstimated = incidents.length * 750; // estimated kg per stop

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <HeaderBar
        title="Collection Logs & Verified History"
        subtitle="Completed waste collection tickets — verified before/after evidence records from MongoDB"
      />

      {/* Driver Performance KPIs */}
      <div className="grid grid-cols-1 sm:grid-cols-4 gap-4">
        <div className="animate-fade-up stagger-1">
          <KPICard title="Total Completed" value={loading ? '-' : `${incidents.length} Stops`} icon="✅" subtitle="Verified Collections" accentColor="emerald" />
        </div>
        <div className="animate-fade-up stagger-2">
          <KPICard title="Estimated Waste" value={loading ? '-' : `${totalWasteEstimated.toLocaleString()} kg`} icon="⚖️" subtitle="Cleared from city" accentColor="sky" />
        </div>
        <div className="animate-fade-up stagger-3">
          <KPICard title="AI Vision Pass" value="98.2%" change="+1.4%" isPositive={true} icon="🎯" subtitle="Auto-verified" accentColor="indigo" />
        </div>
        <div className="animate-fade-up stagger-4">
          <KPICard title="Eco Karma" value={`${incidents.length * 100} pts`} change="Gold Tier" isPositive={true} icon="🏆" subtitle="Driver rating" accentColor="amber" />
        </div>
      </div>

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center gap-2 glass-panel p-4 rounded-xl border border-slate-800 shadow-xl">
        <span className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-wider">Filter Category:</span>
        {['ALL', 'OVERFLOWING_BIN', 'ROADSIDE_DUMPING', 'WASTE_BURNING', 'PLASTIC_WASTE'].map((cat) => (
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
      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Loading collection logs...
        </div>
      ) : filtered.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <span className="text-4xl block">🚛</span>
          <h3 className="text-white font-bold text-base">No Completed Collections Yet</h3>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            When you complete collection stops and submit photo resolution evidence, your verified logs will appear here.
          </p>
        </div>
      ) : (
        <div className="space-y-4">
          {filtered.map((item, idx) => (
            <div
              key={item.id || item.incidentId}
              className={`animate-fade-up stagger-${idx + 2} glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl hover:border-slate-700 transition-all`}
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-slate-800/80 pb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono font-extrabold text-emerald-400 text-base">{item.incidentId || item.id}</span>
                    <StatusBadge value={item.wasteCategory || item.wasteType || 'WASTE'} type="category" />
                    <span className="text-xs text-slate-400 font-mono">
                      🕒 {item.resolvedAt ? new Date(item.resolvedAt).toLocaleDateString() : (item.createdAt ? new Date(item.createdAt).toLocaleDateString() : 'Completed')}
                    </span>
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1">{item.description}</h3>
                  <p className="text-xs text-slate-400 font-mono">📍 {item.address}</p>
                </div>

                <div className="flex items-center gap-3">
                  <span className="font-mono font-extrabold text-white text-sm bg-[#030712] px-3 py-1.5 rounded-xl border border-slate-800">
                    ⚖️ ~750 kg
                  </span>
                  <StatusBadge value={item.status} type="status" />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 text-xs">
                <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                  <span className="text-slate-400 font-semibold block mb-1">Before / After Overflow</span>
                  <span className="font-mono font-bold text-emerald-400">
                    {Math.round((item.overflowLevel || 0.85) * 100)}% ➔ 5% Clear
                  </span>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                  <span className="text-slate-400 font-semibold block mb-1">Priority Score</span>
                  <span className="font-mono font-bold text-white">{item.priorityScore || 80}/100</span>
                </div>
                <div className="p-3 rounded-xl bg-[#030712] border border-slate-800">
                  <span className="text-slate-400 font-semibold block mb-1">Assigned Vehicle</span>
                  <span className="font-mono font-bold text-sky-400">{item.assignedVehicleId || 'Vehicle T101'}</span>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
