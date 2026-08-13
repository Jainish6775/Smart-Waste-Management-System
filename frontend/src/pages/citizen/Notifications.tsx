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

  const getBadgeStyle = (type: NotificationItem['type']) => {
    switch (type) {
      case 'DISPATCH':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30';
      case 'RESOLUTION':
        return 'bg-teal-500/20 text-teal-300 border-teal-500/30';
      case 'AI_UPDATE':
        return 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30';
      case 'ALERT':
      default:
        return 'bg-amber-500/20 text-amber-400 border-amber-500/30';
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <HeaderBar
        title="Citizen Notifications"
        subtitle="Real-time alerts on truck dispatches, AI priority evaluation & resolution photo evidence"
      />

      <div className="flex items-center justify-between glass-panel p-4 rounded-xl border border-slate-800">
        <span className="text-xs font-bold text-slate-300">
          Unread Notifications: <span className="text-emerald-400">{notifications.filter((n) => !n.read).length}</span>
        </span>

        <button
          onClick={markAllAsRead}
          className="px-3.5 py-1.5 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
        >
          ✓ Mark All as Read
        </button>
      </div>

      <div className="space-y-3">
        {notifications.map((n) => (
          <div
            key={n.id}
            className={`p-5 rounded-2xl border transition-all ${
              n.read
                ? 'bg-slate-900/60 border-slate-800'
                : 'bg-slate-900 border-emerald-500/40 shadow-lg shadow-emerald-950/20'
            }`}
          >
            <div className="flex items-start justify-between gap-4">
              <div className="space-y-1">
                <div className="flex items-center gap-2">
                  <span className={`text-[10px] font-bold px-2 py-0.5 rounded border ${getBadgeStyle(n.type)}`}>
                    {n.type}
                  </span>
                  <span className="text-xs text-slate-400">{n.time}</span>
                  {!n.read && (
                    <span className="w-2 h-2 rounded-full bg-emerald-400 animate-pulse"></span>
                  )}
                </div>
                <h3 className="text-sm font-bold text-white mt-1">{n.title}</h3>
                <p className="text-xs text-slate-300">{n.message}</p>
              </div>

              {n.incidentId && (
                <span className="font-mono text-xs font-bold text-emerald-400 bg-slate-950 px-2.5 py-1 rounded border border-slate-800 shrink-0">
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
