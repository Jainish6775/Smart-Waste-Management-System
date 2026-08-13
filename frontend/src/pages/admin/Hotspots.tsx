import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function Hotspots() {
  const [hotspots, setHotspots] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);

  useEffect(() => {
    fetchHotspots();
  }, []);

  const fetchHotspots = async () => {
    setLoading(true);
    try {
      const response = await api.get('/hotspots');
      const list = response.data?.data || [];
      setHotspots(list);
    } catch (err) {
      console.error('Could not fetch hotspots', err);
      // Fallback
      setHotspots([
        {
          zoneId: 'W1',
          riskScore: 91,
          forecastWindow: '12_HOURS',
          predictedOverflowVolumeKg: 1250,
          contributingFactors: ['High population density', 'Historical weekend bin overflow recurrence'],
          recommendation: 'Deploy extra morning collection route for Vehicle T101',
        },
        {
          zoneId: 'W7',
          riskScore: 78,
          forecastWindow: '12_HOURS',
          predictedOverflowVolumeKg: 980,
          contributingFactors: ['Industrial waste dumping history', 'Roadside accumulation risk'],
          recommendation: 'Increase monitoring frequency around Ward 7 main gate',
        },
        {
          zoneId: 'W3',
          riskScore: 64,
          forecastWindow: '12_HOURS',
          predictedOverflowVolumeKg: 620,
          contributingFactors: ['Station entrance crowd overflow'],
          recommendation: 'Scheduled afternoon collection clearance',
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleRefreshHotspots = async () => {
    setRefreshing(true);
    try {
      await api.post('/hotspots/refresh');
      fetchHotspots();
    } catch (err) {
      console.error('Refresh hotspots failed', err);
    } finally {
      setRefreshing(false);
    }
  };

  return (
    <div className="space-y-6">
      <HeaderBar
        title="XGBoost Predictive Hotspot Intelligence"
        subtitle="Machine learning model forecasting 12-hour waste accumulation risk zones across municipal wards"
      />

      <div className="flex items-center justify-between glass-panel p-4 rounded-xl border border-slate-800">
        <div className="flex items-center gap-3">
          <span className="text-xs font-bold text-slate-300">Model Engine: <span className="text-emerald-400 font-mono">XGBoost (v1.2)</span></span>
          <span className="demo-badge text-[10px]">12-HOUR FORECAST</span>
        </div>

        <button
          onClick={handleRefreshHotspots}
          disabled={refreshing}
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all flex items-center gap-2 cursor-pointer disabled:opacity-50"
        >
          {refreshing ? (
            <>
              <span className="w-3.5 h-3.5 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
              <span>Running ML Model...</span>
            </>
          ) : (
            <>
              <span>⚡ Trigger XGBoost Forecast Refresh</span>
            </>
          )}
        </button>
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">Running XGBoost hotspot predictions...</div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {hotspots.map((h, idx) => (
            <div
              key={idx}
              className={`glass-panel p-6 rounded-2xl border transition-all space-y-4 ${
                h.riskScore >= 85
                  ? 'border-rose-500/40 bg-gradient-to-b from-rose-950/20 to-slate-900 shadow-lg shadow-rose-950/20'
                  : 'border-slate-800 bg-slate-900/60'
              }`}
            >
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <span className="text-xs font-semibold text-slate-400">Municipal Zone</span>
                  <div className="text-xl font-extrabold text-white font-heading">Ward {h.zoneId}</div>
                </div>
                <StatusBadge value={h.riskScore >= 85 ? 'CRITICAL' : 'HIGH'} type="priority" />
              </div>

              {/* Risk Score Progress */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-300 font-semibold">Accumulation Risk Score</span>
                  <span className="font-extrabold font-heading text-emerald-400">{h.riskScore} / 100</span>
                </div>
                <div className="w-full h-2.5 rounded-full bg-slate-800 overflow-hidden">
                  <div
                    className={`h-full rounded-full transition-all ${
                      h.riskScore >= 85 ? 'bg-rose-500' : 'bg-amber-500'
                    }`}
                    style={{ width: `${h.riskScore}%` }}
                  ></div>
                </div>
              </div>

              <div className="p-3 rounded-xl bg-slate-900/80 border border-slate-800 text-xs">
                <span className="text-slate-400 block font-semibold mb-0.5">Est. Overflow Volume</span>
                <span className="text-base font-extrabold text-white font-mono">{h.predictedOverflowVolumeKg || 980} kg</span>
              </div>

              <div className="space-y-2 text-xs">
                <span className="text-slate-400 font-semibold uppercase tracking-wider block">Contributing Features:</span>
                <ul className="space-y-1 text-slate-300">
                  {h.contributingFactors?.map((factor: string, i: number) => (
                    <li key={i} className="flex items-start gap-1.5">
                      <span className="text-emerald-400 font-bold">•</span>
                      <span>{factor}</span>
                    </li>
                  )) || <li>High population density</li>}
                </ul>
              </div>

              <div className="p-3 rounded-xl bg-emerald-950/30 border border-emerald-500/30 text-xs text-emerald-300 font-semibold">
                💡 Recommendation: {h.recommendation || 'Deploy extra morning collection route'}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
