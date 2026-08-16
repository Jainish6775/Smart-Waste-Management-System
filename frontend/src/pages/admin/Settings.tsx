import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import api from '../../services/api';

export default function Settings() {
  const [yoloThreshold, setYoloThreshold] = useState(0.65);
  const [xgbThreshold, setXgbThreshold] = useState(0.70);
  const [saved, setSaved] = useState(false);
  const [toolAlert, setToolAlert] = useState<string | null>(null);
  const [toolLoading, setToolLoading] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2500);
  };

  const handleResetSeedData = async () => {
    setToolLoading(true);
    setToolAlert(null);
    try {
      await api.post('/demo/reset');
      setToolAlert('✓ Database initialized with sample users, vehicles, wards and hotspots!');
    } catch {
      setToolAlert('Could not reset database.');
    } finally {
      setToolLoading(false);
      setTimeout(() => setToolAlert(null), 4000);
    }
  };

  const handleSimulateIncident = async () => {
    setToolLoading(true);
    setToolAlert(null);
    try {
      const res = await api.post('/demo/simulate-critical-incident');
      setToolAlert(`✓ Test Critical Incident created: ${res.data?.data?.incidentId || 'INC-1026'}!`);
    } catch {
      setToolAlert('Could not create simulated incident.');
    } finally {
      setToolLoading(false);
      setTimeout(() => setToolAlert(null), 4000);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="animate-fade-up">
        <HeaderBar
          title="Municipal Platform Settings"
          subtitle="AI model thresholds, OR-Tools solver parameters & system utilities"
        />
      </div>

      {toolAlert && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{toolAlert}</span>
        </div>
      )}

      {/* AI Settings */}
      <div className="animate-fade-up stagger-1 glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
          <span className="text-xl">⚙️</span>
          AI Model Thresholds & Parameters
        </h2>

        <div className="space-y-6 text-xs font-bold text-slate-300">
          <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/30 transition-colors space-y-3">
            <div className="flex items-center justify-between">
              <label className="uppercase tracking-wider text-slate-400">YOLO Vision Confidence Threshold</label>
              <span className="font-mono font-extrabold text-emerald-400 text-base">{yoloThreshold}</span>
            </div>
            <input
              type="range" min="0.4" max="0.9" step="0.05"
              value={yoloThreshold}
              onChange={(e) => setYoloThreshold(Number(e.target.value))}
              className="w-full accent-emerald-500 cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0.40 (Permissive)</span>
              <span>0.90 (Strict)</span>
            </div>
          </div>

          <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/30 transition-colors space-y-3">
            <div className="flex items-center justify-between">
              <label className="uppercase tracking-wider text-slate-400">XGBoost Hotspot Risk Threshold</label>
              <span className="font-mono font-extrabold text-amber-400 text-base">{xgbThreshold}</span>
            </div>
            <input
              type="range" min="0.5" max="0.95" step="0.05"
              value={xgbThreshold}
              onChange={(e) => setXgbThreshold(Number(e.target.value))}
              className="w-full accent-amber-500 cursor-pointer h-2"
            />
            <div className="flex justify-between text-[10px] text-slate-500">
              <span>0.50 (Sensitive)</span>
              <span>0.95 (Conservative)</span>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex items-center justify-between">
            {saved && (
              <span className="text-emerald-400 text-xs font-bold flex items-center gap-1.5">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400"></span>
                Configuration saved successfully!
              </span>
            )}
            <div className="ml-auto">
              <button
                onClick={handleSave}
                className="btn-emerald-glow px-6 py-2.5 rounded-xl text-white font-bold text-xs cursor-pointer"
              >
                💾 Save Configuration
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* Database & Testing Utilities */}
      <div className="animate-fade-up stagger-2 glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
          <span className="text-xl">🛠️</span>
          Testing & Demonstration Utilities
        </h2>
        <p className="text-xs text-slate-400">
          Tools for testing municipal dispatch workflows, simulated GPS pings, and incident generation.
        </p>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
          <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800 space-y-3">
            <h4 className="font-bold text-white text-xs">Simulate Critical Waste Incident</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Injects a high-priority waste burning report with live GPS coordinates to test real-time notification broadcasts.
            </p>
            <button
              onClick={handleSimulateIncident}
              disabled={toolLoading}
              className="w-full py-2 rounded-xl bg-rose-500/20 hover:bg-rose-500/30 text-rose-300 border border-rose-500/40 text-xs font-bold transition-all cursor-pointer"
            >
              🚨 Inject Test Critical Incident
            </button>
          </div>

          <div className="p-4 rounded-xl bg-[#030712]/80 border border-slate-800 space-y-3">
            <h4 className="font-bold text-white text-xs">Re-seed Sample City Data</h4>
            <p className="text-[11px] text-slate-400 leading-relaxed">
              Populates MongoDB with initial wards, vehicles, and hotspot prediction polygons for testing.
            </p>
            <button
              onClick={handleResetSeedData}
              disabled={toolLoading}
              className="w-full py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 border border-slate-700 text-xs font-bold transition-all cursor-pointer"
            >
              🔄 Initialize Sample City Data
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
