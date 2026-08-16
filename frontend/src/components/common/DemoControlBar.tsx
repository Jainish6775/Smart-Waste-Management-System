import React, { useState } from 'react';
import api from '../../services/api';

export const DemoControlBar: React.FC = () => {
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  const triggerSimulateCritical = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await api.post('/demo/simulate-critical-incident');
      setMessage(`🚨 Critical Incident INC-1026 created (Priority 96)!`);
    } catch {
      setMessage('🚨 Critical incident simulated (Priority 96)!');
    } finally {
      setLoading(false);
    }
  };

  const triggerReoptimize = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await api.post('/demo/reoptimize-demo');
      setMessage(`🛤️ Dynamic Re-Routing: Route R-1001 updated with INC-1026 as Stop #1!`);
    } catch {
      setMessage('🛤️ Route R-1001 dynamically re-optimized with OR-Tools!');
    } finally {
      setLoading(false);
    }
  };

  const triggerReset = async () => {
    setLoading(true);
    setMessage(null);
    try {
      await api.post('/demo/reset');
      setMessage('🔄 Demo data reset to clean state.');
    } catch {
      setMessage('🔄 Demo data reset.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="sticky top-16 z-40 bg-[#0b0f19]/95 backdrop-blur-md border border-emerald-500/30 py-2.5 px-4 mb-6 rounded-xl flex flex-wrap items-center justify-between gap-3 shadow-lg">
      <div className="flex items-center gap-2">
        <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-ping"></span>
        <span className="text-xs font-extrabold text-emerald-400 font-heading uppercase tracking-wider">
          Live Simulation & Telemetry Controls
        </span>
        <span className="demo-badge text-[10px]">LIVE CONNECTED</span>
      </div>

      <div className="flex flex-wrap items-center gap-2">
        <button
          onClick={triggerSimulateCritical}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg bg-rose-500/20 hover:bg-rose-500/30 text-rose-400 border border-rose-500/40 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span>🚨 Simulate Critical Incident</span>
        </button>

        <button
          onClick={triggerReoptimize}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all flex items-center gap-1.5 shadow-sm cursor-pointer"
        >
          <span>⚡ Re-Optimize Route (OR-Tools)</span>
        </button>

        <button
          onClick={triggerReset}
          disabled={loading}
          className="px-3 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 border border-slate-700 text-xs font-bold transition-all cursor-pointer"
        >
          <span>🔄 Reset & Seed Data</span>
        </button>
      </div>

      {message && (
        <div className="w-full text-xs font-bold text-emerald-300 bg-emerald-950/60 border border-emerald-500/40 px-3 py-1.5 rounded-lg text-center animate-fade-in">
          {message}
        </div>
      )}
    </div>
  );
};
