import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import api from '../../services/api';

interface SystemUser {
  name: string;
  email: string;
  role: string;
  reports?: number;
  status?: string;
}

export default function Users() {
  const [userList, setUserList] = useState<SystemUser[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchUsers();
  }, []);

  const fetchUsers = async () => {
    setLoading(true);
    try {
      const res = await api.get('/users');
      const list = res.data?.data?.content || res.data?.data || [];
      setUserList(list);
    } catch (err) {
      console.error('Could not fetch users', err);
    } finally {
      setLoading(false);
    }
  };

  const getRoleStyle = (role: string) => {
    switch (role) {
      case 'ADMIN': return 'bg-purple-500/15 text-purple-400 border-purple-500/40';
      case 'DRIVER': return 'bg-sky-500/15 text-sky-400 border-sky-500/40';
      default: return 'bg-emerald-500/15 text-emerald-400 border-emerald-500/40';
    }
  };

  const getAvatar = (role: string) => {
    switch (role) {
      case 'ADMIN': return '🛡️';
      case 'DRIVER': return '🚛';
      default: return '👤';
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

        {loading ? (
          <div className="text-center text-slate-400 text-xs py-8">Loading users...</div>
        ) : userList.length === 0 ? (
          <div className="text-center text-slate-500 text-xs py-12 space-y-2">
            <p className="text-3xl">👥</p>
            <p className="font-bold text-slate-400">No users registered yet</p>
            <p>Users will appear here as they register through the portal.</p>
          </div>
        ) : (
          <div className="space-y-3">
            {userList.map((u, idx) => (
              <div
                key={u.email}
                className={`animate-fade-up stagger-${idx + 2} interactive-row p-5 rounded-xl bg-[#030712]/80 border border-slate-800 flex justify-between items-center text-xs`}
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-xl bg-slate-900 border border-slate-800 flex items-center justify-center text-xl group-hover:scale-110 transition-transform">
                    {getAvatar(u.role)}
                  </div>
                  <div>
                    <div className="font-bold text-white text-sm">{u.name}</div>
                    <div className="text-slate-400 font-mono text-[11px]">{u.email}</div>
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  {u.reports !== undefined && (
                    <span className="text-slate-300 font-bold">
                      <span className="text-emerald-400 font-mono">{u.reports}</span> reports
                    </span>
                  )}
                  <span className={`font-mono text-xs font-bold px-2.5 py-1 rounded border ${getRoleStyle(u.role)}`}>
                    {u.role}
                  </span>
                  <span className="text-emerald-400 font-bold flex items-center gap-1">
                    <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>
                    {u.status || 'ACTIVE'}
                  </span>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
