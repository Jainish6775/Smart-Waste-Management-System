import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import api from '../../services/api';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  createdAt: string;
  type: string;
  read: boolean;
  relatedId?: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchNotifications();

    const handleLiveUpdate = () => {
      fetchNotifications();
    };

    window.addEventListener('waste:incident_update', handleLiveUpdate);
    return () => window.removeEventListener('waste:incident_update', handleLiveUpdate);
  }, []);

  const fetchNotifications = async () => {
    setLoading(true);
    try {
      const res = await api.get('/notifications');
      const list = res.data?.data?.content || res.data?.data || [];
      setNotifications(list);
    } catch (err) {
      console.error('Could not fetch notifications', err);
    } finally {
      setLoading(false);
    }
  };

  const markAllAsRead = async () => {
    try {
      await api.patch('/notifications/read-all');
      setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
    } catch (err) {
      console.error('Could not mark all as read', err);
    }
  };

  const markAsRead = async (id: string) => {
    try {
      await api.patch(`/notifications/${id}/read`);
      setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
    } catch (err) {
      console.error('Could not mark notification as read', err);
    }
  };

  const getBadgeStyle = (type: string) => {
    const t = String(type || '').toUpperCase();
    if (t.includes('ASSIGN') || t.includes('DISPATCH')) return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
    if (t.includes('RESOLVE') || t.includes('CLEAN')) return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
    if (t.includes('AI') || t.includes('PRIORITY')) return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40';
    return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
  };

  const getIconForType = (type: string) => {
    const t = String(type || '').toUpperCase();
    if (t.includes('ASSIGN') || t.includes('DISPATCH')) return '🚛';
    if (t.includes('RESOLVE') || t.includes('CLEAN')) return '✅';
    if (t.includes('AI') || t.includes('PRIORITY')) return '🤖';
    return '🔔';
  };

  const unreadCount = notifications.filter((n) => !n.read).length;

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <div className="animate-fade-up">
        <HeaderBar
          title="Citizen Notifications"
          subtitle="Real-time alerts on truck dispatches, AI priority evaluation & resolution photo evidence"
        />
      </div>

      <div className="animate-fade-up stagger-1 flex items-center justify-between glass-panel p-4 rounded-xl border border-slate-800 shadow-xl">
        <span className="text-xs font-bold text-slate-300 flex items-center gap-2">
          Unread Notifications:
          <span className={`font-extrabold px-2 py-0.5 rounded-full text-xs ${unreadCount > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse' : 'text-slate-500'}`}>
            {unreadCount}
          </span>
        </span>

        {notifications.length > 0 && (
          <button
            onClick={markAllAsRead}
            className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer hover:scale-105"
          >
            ✓ Mark All as Read
          </button>
        )}
      </div>

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Loading notifications...
        </div>
      ) : notifications.length === 0 ? (
        <div className="glass-panel p-12 rounded-2xl border border-slate-800 text-center space-y-3">
          <span className="text-4xl block">🔔</span>
          <h3 className="text-white font-bold text-base">No Notifications Yet</h3>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            You will receive instant updates here when municipal collection trucks are dispatched or when your reported waste issues are cleared.
          </p>
        </div>
      ) : (
        <div className="space-y-3">
          {notifications.map((n, idx) => (
            <div
              key={n.id}
              onClick={() => markAsRead(n.id)}
              className={`animate-slide-left stagger-${idx + 1} p-5 rounded-2xl border transition-all shadow-xl cursor-pointer group ${
                n.read
                  ? 'bg-[#0b0f19]/70 border-slate-800 hover:border-slate-700'
                  : 'glass-panel border-emerald-500/40 shadow-lg shadow-emerald-950/40 hover:border-emerald-500/60'
              }`}
            >
              <div className="flex items-start justify-between gap-4">
                <div className="flex items-start gap-3">
                  <div className={`w-10 h-10 rounded-xl flex items-center justify-center text-xl shrink-0 border ${
                    n.read ? 'bg-slate-900 border-slate-800' : 'bg-emerald-500/10 border-emerald-500/30'
                  } group-hover:scale-110 transition-transform`}>
                    {getIconForType(n.type)}
                  </div>
                  <div className="space-y-1">
                    <div className="flex items-center gap-2 flex-wrap">
                      <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getBadgeStyle(n.type)}`}>
                        {n.type ? n.type.replace(/_/g, ' ') : 'ALERT'}
                      </span>
                      <span className="text-xs text-slate-400 font-medium">
                        {n.createdAt ? new Date(n.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }) : ''}
                      </span>
                      {!n.read && (
                        <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                      )}
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1 group-hover:text-emerald-200 transition-colors">{n.title}</h3>
                    <p className="text-xs text-slate-300 font-medium leading-relaxed">{n.message}</p>
                  </div>
                </div>

                {n.relatedId && (
                  <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                    {n.relatedId}
                  </span>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
