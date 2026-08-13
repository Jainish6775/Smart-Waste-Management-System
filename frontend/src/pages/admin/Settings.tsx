import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';

export default function Settings() {
  const [yoloThreshold, setYoloThreshold] = useState(0.65);
  const [xgbThreshold, setXgbThreshold] = useState(0.70);
  const [saved, setSaved] = useState(false);

  const handleSave = () => {
    setSaved(true);
    setTimeout(() => setSaved(false), 2000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="animate-fade-up">
        <HeaderBar
          title="Municipal Platform Settings"
          subtitle="AI model thresholds, OR-Tools solver parameters & notification channels"
        />
      </div>

      <div className="animate-fade-up stagger-1 glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl space-y-6">
        <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
          <span className="text-xl">⚙️</span>
          AI Thresholds & System Controls
        </h2>

        <div className="space-y-6 text-xs font-bold text-slate-300">
          <div className="animate-fade-up stagger-2 p-4 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/30 transition-colors space-y-3">
            <div className="flex items-center justify-between">
              <label className="uppercase tracking-wider text-slate-400">YOLO Confidence Threshold</label>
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

          <div className="animate-fade-up stagger-3 p-4 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/30 transition-colors space-y-3">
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

          <div className="animate-fade-up stagger-4 pt-4 border-t border-slate-800 flex items-center justify-between">
            {saved && (
              <span className="text-emerald-400 text-xs font-bold animate-fade-up flex items-center gap-1.5">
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
    </div>
  );
}
