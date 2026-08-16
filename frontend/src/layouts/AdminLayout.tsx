import { Outlet, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { ThemeToggle } from '../context/ThemeContext';

const navItems = [
  { path: '/admin/dashboard', label: 'Command Center', icon: '📊' },
  { path: '/admin/map', label: 'Interactive Map', icon: '🗺️' },
  { path: '/admin/complaints', label: 'Complaints', icon: '📋' },
  { path: '/admin/hotspots', label: 'Hotspots (AI)', icon: '🔥' },
  { path: '/admin/vehicles', label: 'Vehicles', icon: '🚛' },
  { path: '/admin/routes', label: 'Route Engine', icon: '🛤️' },
  { path: '/admin/analytics', label: 'Analytics', icon: '📈' },
  { path: '/admin/users', label: 'Users', icon: '👥' },
  { path: '/admin/settings', label: 'Settings', icon: '⚙️' },
];

export default function AdminLayout() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/');
  };

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 flex cyber-grid-pattern selection:bg-emerald-500 selection:text-white">
      {/* Sidebar */}
      <aside className="w-64 bg-[#0b0f19]/95 backdrop-blur-xl border-r border-slate-800/80 flex flex-col fixed h-full z-20 shadow-2xl">
        <div className="p-4 border-b border-slate-800/80 flex items-center justify-between">
          <div className="flex items-center gap-2.5">
            <div className="w-9.5 h-9.5 rounded-xl bg-gradient-to-tr from-emerald-600 to-teal-400 flex items-center justify-center text-lg shadow-lg shadow-emerald-500/25 text-white transform hover:scale-105 transition-transform">
              🌿
            </div>
            <div>
              <h1 className="text-lg font-extrabold text-white font-heading tracking-tight">NIRVANA</h1>
              <p className="text-[10px] text-emerald-400 uppercase font-bold tracking-wider flex items-center gap-1">
                <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                Command Center
              </p>
            </div>
          </div>
          <ThemeToggle className="scale-90" />
        </div>

        <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
          {navItems.map((item) => (
            <NavLink
              key={item.path}
              to={item.path}
              className={({ isActive }: { isActive: boolean }) =>
                `flex items-center gap-3 px-3.5 py-2.5 rounded-xl text-sm font-bold transition-all duration-300 ${
                  isActive
                    ? 'bg-emerald-500/15 text-emerald-400 border border-emerald-500/40 shadow-lg shadow-emerald-950/60 translate-x-1'
                    : 'text-slate-400 hover:bg-slate-900/80 hover:text-emerald-300 hover:translate-x-0.5'
                }`
              }
            >
              <span className="text-lg">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="p-4 border-t border-slate-800/80 bg-[#030712]/80">
          <div className="flex items-center gap-3 mb-3">
            <div className="w-9 h-9 rounded-full bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 flex items-center justify-center font-bold text-sm shadow-sm shadow-emerald-950">
              {user?.name?.charAt(0) || 'A'}
            </div>
            <div className="truncate">
              <div className="text-xs font-extrabold text-white truncate">{user?.name}</div>
              <div className="text-[10px] text-emerald-400 font-mono font-bold">{user?.role}</div>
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

      {/* Main Content with Entrance Animation */}
      <main className="flex-1 ml-64 p-6 min-h-screen animate-fade-in">
        <Outlet />
      </main>
    </div>
  );
}
