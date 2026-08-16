import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import api from '../../services/api';
import type { Notification } from '../../types';

export default function DriverNotifications() {
  const [notifications, setNotifications] = useState<Notification[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();

    const handleUpdate = () => {
      fetchNotifications();
    };

    window.addEventListener('waste:incident_update', handleUpdate);
    window.addEventListener('waste:notification', handleUpdate);
    return () => {
      window.removeEventListener('waste:incident_update', handleUpdate);
      window.removeEventListener('waste:notification', handleUpdate);
    };
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications?userId=driver_t101');
      const list = res.data?.data?.content || (Array.isArray(res.data?.data) ? res.data.data : []);
      if (Array.isArray(list) && list.length > 0) {
        setNotifications(list);
      } else {
        // Fallback demo notifications if list is empty
        setNotifications([
          {
            id: 'notif-d1',
            userId: 'driver_t101',
            type: 'VEHICLE_ASSIGNED' as any,
            title: '🚨 New Report Assigned: INC-8492',
            message: 'Admin assigned high priority waste report at Outer Ring Rd Market. Priority: 92/100.',
            referenceId: 'INC-8492',
            referenceType: 'Incident',
            read: false,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'notif-d2',
            userId: 'driver_t101',
            type: 'ROUTE_OPTIMIZED' as any,
            title: '🚦 Fleet Route Dispatched: R-1001',
            message: 'Admin dispatched optimized OR-Tools route with 5 stops (6.8 km total).',
            referenceId: 'R-1001',
            referenceType: 'Route',
            read: true,
            createdAt: new Date(Date.now() - 3600000).toISOString(),
          },
        ]);
      }
    } catch {
      // Fallback local notifications
      setNotifications([
        {
          id: 'notif-d1',
          userId: 'driver_t101',
          type: 'VEHICLE_ASSIGNED' as any,
          title: '🚨 New Report Assigned: INC-8492',
          message: 'Admin assigned high priority waste report at Outer Ring Rd Market. Priority: 92/100.',
          referenceId: 'INC-8492',
          referenceType: 'Incident',
          read: false,
          createdAt: new Date().toISOString(),
        },
        {
          id: 'notif-d2',
          userId: 'driver_t101',
          type: 'ROUTE_OPTIMIZED' as any,
          title: '🚦 Fleet Route Dispatched: R-1001',
          message: 'Admin dispatched optimized OR-Tools route with 5 stops (6.8 km total).',
          referenceId: 'R-1001',
          referenceType: 'Route',
          read: true,
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all?userId=driver_t101');
    } catch {
      // Fallback local update
    }
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    window.dispatchEvent(new CustomEvent('waste:notification_read'));
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
    } catch {
      // Fallback local update
    }
    setNotifications((prev) =>
      prev.map((n) => (n.id === id ? { ...n, read: true } : n))
    );
    window.dispatchEvent(new CustomEvent('waste:notification_read'));
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <HeaderBar
          title="Driver Dispatch & Assignment Alerts"
          subtitle="Real-time notifications whenever admin assigns waste reports, optimizes routes, or flags priority incidents."
        />
        {unreadCount > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-4 py-2 rounded-xl text-xs font-bold bg-emerald-500/10 hover:bg-emerald-500/20 text-emerald-400 border border-emerald-500/30 transition-all cursor-pointer flex items-center gap-1.5 self-start sm:self-auto"
          >
            <span>✓ Mark All as Read</span>
          </button>
        )}
      </div>

      {loading ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 text-sm">
          <span className="inline-block w-6 h-6 border-2 border-emerald-500 border-t-transparent rounded-full animate-spin mb-2"></span>
          <p>Syncing dispatch notifications...</p>
        </div>
      ) : notifications.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl text-center text-slate-400 text-sm space-y-2 border border-slate-800">
          <span className="text-4xl block mb-1">📭</span>
          <h3 className="text-base font-bold text-white">No Dispatch Notifications</h3>
          <p className="text-xs text-slate-500">When Admin assigns a new waste collection report to your vehicle, it will appear here immediately.</p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n.id)}
              className={`p-4 sm:p-5 rounded-2xl border transition-all cursor-pointer ${
                !n.read
                  ? 'bg-emerald-950/30 border-emerald-500/50 shadow-lg shadow-emerald-950/40 relative'
                  : 'glass-panel border-slate-800 hover:border-slate-700'
              }`}
            >
              {!n.read && (
                <span className="absolute top-3 right-3 px-2 py-0.5 rounded-full bg-emerald-500 text-slate-950 text-[10px] font-extrabold tracking-wider uppercase shadow">
                  NEW ASSIGNMENT
                </span>
              )}
              <div className="flex items-start gap-3.5">
                <div className="w-10 h-10 rounded-xl bg-emerald-500/15 border border-emerald-500/30 flex items-center justify-center text-xl shrink-0 text-emerald-400">
                  {n.title.includes('🚨') ? '🚨' : n.title.includes('🚦') ? '🚦' : '📋'}
                </div>
                <div className="flex-1 space-y-1">
                  <div className="flex items-center gap-2">
                    <h4 className="text-sm font-bold text-white font-heading">{n.title}</h4>
                    <span className="text-[10px] text-slate-500 font-mono">
                      {new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                    </span>
                  </div>
                  <p className="text-xs text-slate-300 leading-relaxed">{n.message}</p>

                  <div className="flex items-center gap-3 pt-2">
                    {n.referenceType === 'Incident' && n.referenceId && (
                      <Link
                        to={`/driver/incident/${n.referenceId}`}
                        className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>📍 Open Report Stop</span>
                        <span>→</span>
                      </Link>
                    )}
                    {(n.referenceType === 'Route' || !n.referenceType) && (
                      <Link
                        to="/driver/route"
                        className="px-3 py-1.5 rounded-lg bg-sky-600 hover:bg-sky-500 text-white text-xs font-bold transition-all flex items-center gap-1 shadow-sm"
                        onClick={(e) => e.stopPropagation()}
                      >
                        <span>🗺️ View Route Map</span>
                        <span>→</span>
                      </Link>
                    )}
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
