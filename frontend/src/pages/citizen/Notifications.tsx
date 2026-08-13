import { useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';

interface NotificationItem {
  id: string;
  title: string;
  message: string;
  time: string;
  type: 'DISPATCH' | 'RESOLUTION' | 'AI_UPDATE' | 'ALERT';
  read: boolean;
  incidentId?: string;
}

export default function Notifications() {
  const [notifications, setNotifications] = useState<NotificationItem[]>([
    {
      id: 'n1',
      title: '🚛 Collection Truck Dispatched',
      message: 'Vehicle T101 has been assigned to your reported incident INC-7621 at Market Road. ETA 14 mins.',
      time: '10 mins ago',
      type: 'DISPATCH',
      read: false,
      incidentId: 'INC-7621',
    },
    {
      id: 'n2',
      title: '📷 Resolution Photo Uploaded & Verified',
      message: 'Driver driver_t101 uploaded after-collection evidence photos. AI Computer Vision verified 94% overflow reduction.',
      time: '45 mins ago',
      type: 'RESOLUTION',
      read: false,
      incidentId: 'INC-1024',
    },
    {
      id: 'n3',
      title: '🤖 AI Priority Score Evaluated',
      message: 'Your reported waste issue INC-1026 received Priority Score 96/100 due to severe overflow and hotspot risk.',
      time: '2 hours ago',
      type: 'AI_UPDATE',
      read: true,
      incidentId: 'INC-1026',
    },
    {
      id: 'n4',
      title: '🔗 Duplicate Report Clustered',
      message: 'Your report was automatically clustered into Cluster CLS-482 alongside 18 nearby citizen complaints.',
      time: 'Yesterday',
      type: 'ALERT',
      read: true,
      incidentId: 'INC-982',
    },
  ]);

  const markAllAsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const markAsRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const getBadgeStyle = (type: NotificationItem['type']) => {
    switch (type) {
      case 'DISPATCH':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'RESOLUTION':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/40';
      case 'AI_UPDATE':
        return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/40';
      case 'ALERT':
      default:
        return 'bg-amber-500/20 text-amber-400 border-amber-500/40';
    }
  };

  const getIconForType = (type: NotificationItem['type']) => {
    switch (type) {
      case 'DISPATCH': return '🚛';
      case 'RESOLUTION': return '✅';
      case 'AI_UPDATE': return '🤖';
      case 'ALERT': return '🔔';
    }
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
          <span className={`font-extrabold px-2 py-0.5 rounded-full text-xs ${unreadCount > 0 ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40 animate-pulse-glow' : 'text-slate-500'}`}>
            {unreadCount}
          </span>
        </span>

        <button
          onClick={markAllAsRead}
          className="px-3.5 py-1.5 rounded-lg bg-slate-900 hover:bg-slate-800 text-slate-200 text-xs font-bold border border-slate-700 transition-all cursor-pointer hover:scale-105"
        >
          ✓ Mark All as Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n, idx) => (
          <div
            key={n.id}
            onClick={() => markAsRead(n.id)}
            className={`animate-slide-left stagger-${idx + 1} p-5 rounded-2xl border transition-all shadow-xl cursor-pointer group ${
              n.read
                ? 'bg-[#0b0f19]/70 border-slate-800 hover:border-slate-700'
                : 'glass-panel border-emerald-500/40 shadow-lg shadow-emerald-950/40 hover:border-emerald-500/60 animate-pulse-glow'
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
                      {n.type.replace('_', ' ')}
                    </span>
                    <span className="text-xs text-slate-400 font-medium">{n.time}</span>
                    {!n.read && (
                      <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
                    )}
                  </div>
                  <h3 className="text-sm font-bold text-white mt-1 group-hover:text-emerald-200 transition-colors">{n.title}</h3>
                  <p className="text-xs text-slate-300 font-medium leading-relaxed">{n.message}</p>
                </div>
              </div>

              {n.incidentId && (
                <span className="font-mono text-xs font-bold text-emerald-400 bg-emerald-500/10 px-2.5 py-1 rounded border border-emerald-500/30 shrink-0 group-hover:bg-emerald-500/20 transition-colors">
                  {n.incidentId}
                </span>
              )}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
