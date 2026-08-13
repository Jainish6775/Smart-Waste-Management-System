import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';

export default function Settings() {
  const [aiMode, setAiMode] = useState('DEMO_MODEL');
  const [gpsMode, setGpsMode] = useState('SIMULATED');
  const [routingMode, setRoutingMode] = useState('OR_TOOLS_VRP');
  const [saved, setSaved] = useState(false);

  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    setSaved(true);
    setTimeout(() => setSaved(false), 3000);
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <HeaderBar
        title="Platform Configuration & SIH Engine Settings"
        subtitle="Configure AI computer vision modes, Google OR-Tools VRP parameters & GPS telemetry options"
      />

      {saved && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-bold text-xs text-center animate-fade-in">
          ✓ System Settings Saved Successfully!
        </div>
      )}

      <form onSubmit={handleSaveSettings} className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
        <div className="space-y-4">
          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              AI Vision Engine Mode
            </label>
            <select
              value={aiMode}
              onChange={(e) => setAiMode(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="DEMO_MODEL">DEMO_MODEL — Simulated YOLO Computer Vision (Hackathon Compliant)</option>
              <option value="REAL_MODEL">REAL_MODEL — Live PyTorch YOLOv8 Weights</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Route Optimization Solver Engine
            </label>
            <select
              value={routingMode}
              onChange={(e) => setRoutingMode(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="OR_TOOLS_VRP">OR_TOOLS_VRP — Google OR-Tools Vehicle Routing Problem Solver</option>
              <option value="DISTANCE_MATRIX">DISTANCE_MATRIX — Haversine Distance Matrix Fallback</option>
            </select>
          </div>

          <div>
            <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
              Vehicle Telemetry & GPS Mode
            </label>
            <select
              value={gpsMode}
              onChange={(e) => setGpsMode(e.target.value)}
              className="w-full px-4 py-3 rounded-xl bg-slate-900 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
            >
              <option value="SIMULATED">SIMULATED — Simulated GPS Telemetry Movement</option>
              <option value="LIVE_HARDWARE">LIVE_HARDWARE — Physical OBD-II / Hardware GPS Stream</option>
            </select>
          </div>
        </div>

        <div className="pt-4 border-t border-slate-800 flex justify-end">
          <button
            type="submit"
            className="px-6 py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all cursor-pointer"
          >
            Save Configuration Changes →
          </button>
        </div>
      </form>
    </div>
  );
}
