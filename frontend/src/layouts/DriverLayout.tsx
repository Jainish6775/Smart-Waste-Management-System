import { useState, useEffect } from 'react';
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../context/ThemeContext';
import api from '../services/api';
import type { Notification } from '../types';

export default function DriverLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [unreadCount, setUnreadCount] = useState(0);
  const [activeAlert, setActiveAlert] = useState<Notification | null>(null);

  const fetchUnreadCount = async () => {
    try {
      const res = await api.get('/notifications?userId=driver_t101');
      const list: Notification[] = res.data?.data?.content || (Array.isArray(res.data?.data) ? res.data.data : []);
      if (Array.isArray(list)) {
        const unread = list.filter((n) => !n.read);
        setUnreadCount(unread.length);

        // If there is a new unread vehicle assignment in last 5 minutes, trigger popup
        if (unread.length > 0) {
          const latest = unread[0];
          const diffMs = Date.now() - new Date(latest.createdAt).getTime();
          if (diffMs < 300000) {
            setActiveAlert(latest);
          }
        }
      }
    } catch {
      // offline fallback
    }
  };

  useEffect(() => {
    fetchUnreadCount();

    const handleUpdate = (e: any) => {
      fetchUnreadCount();
      if (e.detail?.incidentId) {
        setActiveAlert({
          id: 'temp-' + Date.now(),
          userId: 'driver_t101',
          type: 'VEHICLE_ASSIGNED' as any,
          title: `🚨 New Assignment: ${e.detail.incidentId}`,
          message: `Admin assigned report ${e.detail.incidentId} (${e.detail.address || 'Assigned Zone'}). Priority: ${e.detail.priorityScore || 90}/100.`,
          referenceId: e.detail.incidentId,
          referenceType: 'Incident',
          read: false,
          createdAt: new Date().toISOString(),
        });
      }
    };

    const handleRead = () => {
      setUnreadCount((prev) => Math.max(prev - 1, 0));
    };

    window.addEventListener('waste:incident_update', handleUpdate);
    window.addEventListener('waste:notification', handleUpdate);
    window.addEventListener('waste:notification_read', handleRead);

    // Poll every 10s for real-time dispatch alerts
    const interval = setInterval(fetchUnreadCount, 10000);

    return () => {
      window.removeEventListener('waste:incident_update', handleUpdate);
      window.removeEventListener('waste:notification', handleUpdate);
      window.removeEventListener('waste:notification_read', handleRead);
      clearInterval(interval);
    };
  }, []);

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  const navItems = [
    { path: '/driver/dashboard', label: 'Dashboard', icon: '📊' },
    { path: '/driver/route', label: 'Assigned Route', icon: '🛤️' },
    { path: '/driver/stops', label: 'Stops List', icon: '📍' },
    {
      path: '/driver/notifications',
      label: 'Notifications',
      icon: '🔔',
      badge: unreadCount > 0 ? unreadCount : undefined,
    },
    { path: '/driver/history', label: 'History', icon: '📜' },
    { path: '/driver/profile', label: 'Profile', icon: '👤' },
  ];

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex cyber-grid-pattern selection:bg-emerald-500 selection:text-white">
      {/* Real-time Floating Assignment Alert Toast Banner */}
      {activeAlert && (
        <div className="fixed top-4 right-4 z-50 max-w-md w-full animate-slide-right">
          <div className="p-4 rounded-2xl bg-gradient-to-r from-emerald-950 via-[#0b0f19] to-[#0b0f19] border-2 border-emerald-400 shadow-2xl shadow-emerald-950/80 backdrop-blur-xl flex items-start gap-3 relative">
            <div className="w-10 h-10 rounded-xl bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center text-xl shrink-0 animate-bounce">
              🚨
            </div>
            <div className="flex-1 space-y-1 pr-6">
              <div className="flex items-center gap-2">
                <span className="text-xs font-extrabold text-emerald-400 uppercase tracking-wider">
                  Admin Assigned New Report!
                </span>
              </div>
              <h4 className="text-sm font-bold text-white leading-snug">{activeAlert.title}</h4>
              <p className="text-xs text-slate-300 line-clamp-2">{activeAlert.message}</p>
              <div className="flex items-center gap-2 pt-2">
                {activeAlert.referenceType === 'Incident' && activeAlert.referenceId ? (
                  <Link
                    to={`/driver/incident/${activeAlert.referenceId}`}
                    onClick={() => setActiveAlert(null)}
                    className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1"
                  >
                    <span>📍 View Incident Stop</span>
                    <span>→</span>
                  </Link>
                ) : (
                  <Link
                    to="/driver/route"
                    onClick={() => setActiveAlert(null)}
                    className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white font-bold text-xs shadow transition-all flex items-center gap-1"
                  >
                    <span>🗺️ Open Route Map</span>
                    <span>→</span>
                  </Link>
                )}
                <button
                  onClick={() => setActiveAlert(null)}
                  className="px-2.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold"
                >
                  Dismiss
                </button>
              </div>
            </div>
            <button
              onClick={() => setActiveAlert(null)}
              className="absolute top-3 right-3 text-slate-400 hover:text-white text-xs focus:outline-none cursor-pointer"
            >
              ✕
            </button>
          </div>
        </div>
      )}

      {/* Sidebar */}
      <aside className="w-64 bg-[#0b0f19]/95 backdrop-blur-xl border-r border-slate-800/80 flex flex-col fixed h-full z-20 shadow-2xl">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9.5 h-9.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-lg shadow-lg shadow-emerald-500/25 text-white transform hover:scale-105 transition-transform">
              🚛
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white font-heading tracking-tight">NIRVANA</h1>
              <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Driver Operations
              </p>
            </div>
          </div>
          <ThemeToggle className="scale-90" />
        </div>

        <nav className="flex-1 p-3 space-y-1.5 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }: { isActive: boolean }) =>
                `flex items-center justify-between px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-lg shadow-emerald-950/60 translate-x-1'
                    : 'text-slate-400 hover:bg-slate-900/80 hover:text-emerald-300 hover:translate-x-0.5'
                }`
              }
            >
              <div className="flex items-center gap-3">
                <span className="text-lg">{item.icon}</span>
                <span>{item.label}</span>
              </div>
              {item.badge !== undefined && (
                <span className="px-2 py-0.5 text-[10px] font-extrabold rounded-full bg-emerald-500 text-slate-950 shadow">
                  {item.badge}
                </span>
              )}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80 bg-[#030712]/80">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-bold text-sm shadow-sm shadow-emerald-950">
              {user?.name?.charAt(0) || 'D'}
            </div>
            <div className="truncate">
              <div className="text-xs font-extrabold text-white truncate">{user?.name}</div>
              <div className="text-[10px] text-emerald-400 font-mono font-bold">Driver Fleet #T101</div>
            </div>
          </div>
          <button
            onClick={handleLogout}
            className="w-full text-center py-2 text-xs font-bold text-rose-400 hover:text-rose-300 bg-rose-500/10 hover:bg-rose-500/20 border border-rose-500/30 rounded-xl transition-all cursor-pointer hover:shadow-md hover:shadow-rose-950/40"
          >
            Sign Out
          </button>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 ml-64 p-6 min-h-screen animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
