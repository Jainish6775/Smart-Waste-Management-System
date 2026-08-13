import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';

export default function Vehicles() {
  const vehicles = [
    { code: 'T101', driver: 'Demo Driver (driver_t101)', capacity: 2400, maxCapacity: 5000, status: 'ON_ROUTE', assignedRoute: 'R-1001', fuelLevel: 72 },
    { code: 'T102', driver: 'Driver Officer 2', capacity: 1800, maxCapacity: 5000, status: 'IDLE', assignedRoute: 'R-1002', fuelLevel: 88 },
    { code: 'T103', driver: 'Driver Officer 3', capacity: 0, maxCapacity: 5000, status: 'MAINTENANCE', assignedRoute: 'None', fuelLevel: 45 },
  ];

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'ON_ROUTE': return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'IDLE': return 'bg-sky-500/20 text-sky-400 border-sky-500/40';
      case 'MAINTENANCE': return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
      default: return 'bg-slate-500/20 text-slate-400 border-slate-500/40';
    }
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Fleet Vehicles Tracking"
          subtitle="GPS tracked waste collection truck fleet, payload weight status & driver assignment"
        />
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="animate-fade-up stagger-1"><KPICard title="Active Trucks" value={2} icon="🚛" subtitle="GPS Connected" accentColor="emerald" /></div>
        <div className="animate-fade-up stagger-2"><KPICard title="Total Fleet Load" value="4,200 kg" icon="⚖️" subtitle="Combined payload" accentColor="sky" /></div>
        <div className="animate-fade-up stagger-3"><KPICard title="Under Maintenance" value={1} icon="🔧" subtitle="T103 scheduled" accentColor="amber" /></div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {vehicles.map((v, idx) => {
          const loadPct = Math.round((v.capacity / v.maxCapacity) * 100);
          return (
            <div
              key={v.code}
              className={`animate-fade-up stagger-${idx + 2} glass-panel p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl group relative overflow-hidden`}
            >
              {/* Ambient hover glow */}
              <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500 rounded-2xl pointer-events-none"></div>

              <div className="flex justify-between items-center border-b border-slate-800 pb-3 relative z-10">
                <div className="flex items-center gap-3">
                  <span className="text-2xl group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">🚛</span>
                  <span className="font-mono text-lg font-extrabold text-emerald-400 font-heading">{v.code}</span>
                </div>
                <span className={`text-xs font-bold px-2.5 py-1 rounded-md border flex items-center gap-1.5 ${getStatusStyle(v.status)}`}>
                  {v.status === 'ON_ROUTE' && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
                  {v.status}
                </span>
              </div>

              <div className="space-y-3 text-xs text-slate-300 relative z-10">
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Driver</span>
                  <span className="font-bold text-white">{v.driver}</span>
                </div>
                <div className="flex justify-between items-center">
                  <span className="text-slate-400 font-semibold">Assigned Route</span>
                  <span className="font-mono text-emerald-400 font-bold">{v.assignedRoute}</span>
                </div>

                {/* Animated Payload Capacity Bar */}
                <div className="pt-2 space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Payload Capacity</span>
                    <span className="font-mono text-emerald-400 font-extrabold">{v.capacity.toLocaleString()} / {v.maxCapacity.toLocaleString()} kg</span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
                    <div
                      className={`h-full rounded-full animate-progress shadow-sm ${loadPct > 80 ? 'bg-rose-500' : loadPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'}`}
                      style={{ width: `${loadPct}%` }}
                    ></div>
                  </div>
                </div>

                {/* Animated Fuel Level Bar */}
                <div className="space-y-1.5">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Fuel Level</span>
                    <span className="font-mono text-sky-400 font-extrabold">{v.fuelLevel}%</span>
                  </div>
                  <div className="w-full h-2 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
                    <div
                      className={`h-full rounded-full animate-progress shadow-sm ${v.fuelLevel < 50 ? 'bg-rose-500' : 'bg-sky-500'}`}
                      style={{ width: `${v.fuelLevel}%` }}
                    ></div>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </div>
  );
}
