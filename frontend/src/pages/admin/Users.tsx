import { HeaderBar } from '../../components/common/HeaderBar';

export default function Users() {
  const userList = [
    { name: 'Demo Citizen', email: 'citizen@nirvana.demo', role: 'CITIZEN', reports: 14, status: 'ACTIVE', avatar: '👤' },
    { name: 'Municipal Admin', email: 'admin@nirvana.demo', role: 'ADMIN', reports: 0, status: 'ACTIVE', avatar: '🛡️' },
    { name: 'Fleet Driver T101', email: 'driver@nirvana.demo', role: 'DRIVER', reports: 42, status: 'ON_DUTY', avatar: '🚛' },
  ];

  const getRoleStyle = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-500/15 text-purple-400 border-purple-500/40';
      case 'DRIVER': return 'bg-sky-500/15 text-sky-400 border-sky-500/40';
      default: return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';
    }
  };

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="User & Access Management"
          subtitle="Manage municipal officers, citizen accounts & fleet drivers"
        />
      </div>

      <div className="animate-fade-up stagger-1 glass-panel rounded-2xl border border-slate-800 p-6 shadow-xl space-y-4">
        <h2 className="text-lg font-bold text-white font-heading flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
          Registered System Users
        </h2>

        <div className="space-y-3">
          {userList.map((u, idx) => (
            <div
              key={u.email}
              className={`animate-fade-up stagger-${idx + 2} interactive-row p-5 rounded-xl bg-[#030712]/80 border border-slate-800 flex justify-between items-center text-xs`}
            >
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                  {u.avatar}
                </div>
                <div>
                  <div className="font-bold text-white text-sm">{u.name}</div>
                  <div className="text-slate-400 font-mono text-[11px]">{u.email}</div>
                </div>
              </div>
              <div className="flex items-center gap-3">
                <span className="text-slate-300 font-bold">
                  <span className="text-emerald-400 font-mono">{u.reports}</span> reports
                </span>
                <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded border ${getRoleStyle(u.role)}`}>
                  {u.role}
                </span>
                <span className="text-emerald-400 font-bold flex items-center gap-1">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  {u.status}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
