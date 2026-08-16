import React, { createContext, useContext, useEffect, useState, type ReactNode } from 'react';
import { useAuth } from './AuthContext';

export interface LiveNotification {
  id: string;
  title: string;
  message: string;
  type?: string;
  timestamp: string;
}

interface LiveEventContextType {
  notifications: LiveNotification[];
  connected: boolean;
  clearNotification: (id: string) => void;
}

const LiveEventContext = createContext<LiveEventContextType>({
  notifications: [],
  connected: false,
  clearNotification: () => {},
});

export const LiveEventProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const { isAuthenticated } = useAuth();
  const [notifications, setNotifications] = useState<LiveNotification[]>([]);
  const [connected, setConnected] = useState(false);

  useEffect(() => {
    let eventSource: EventSource | null = null;
    let retryTimeout: any = null;

    const connectSSE = () => {
      try {
        eventSource = new EventSource('/api/notifications/stream');

        eventSource.onopen = () => {
          setConnected(true);
        };

        eventSource.addEventListener('CONNECTED', () => {
          setConnected(true);
        });

        eventSource.addEventListener('NEW_INCIDENT', (e) => {
          try {
            const data = JSON.parse(e.data);
            addNotification({
              id: 'inc_' + Date.now(),
              title: `🚨 New Incident: ${data.incidentId || 'Report'}`,
              message: `${data.description || 'New waste accumulation reported'} (${data.severity || 'HIGH'})`,
              type: 'NEW_INCIDENT',
              timestamp: new Date().toLocaleTimeString(),
            });
            window.dispatchEvent(new CustomEvent('waste:incident_update', { detail: data }));
          } catch (err) {
            console.error('Error parsing NEW_INCIDENT SSE data', err);
          }
        });

        eventSource.addEventListener('INCIDENT_ASSIGNED', (e) => {
          try {
            const data = JSON.parse(e.data);
            addNotification({
              id: 'assign_' + Date.now(),
              title: `🚛 Dispatch: ${data.assignedVehicleId || 'Vehicle'} Assigned`,
              message: `Assigned to ${data.incidentId || 'Incident'} for collection`,
              type: 'INCIDENT_ASSIGNED',
              timestamp: new Date().toLocaleTimeString(),
            });
            window.dispatchEvent(new CustomEvent('waste:incident_update', { detail: data }));
          } catch (err) {
            console.error('Error parsing INCIDENT_ASSIGNED SSE data', err);
          }
        });

        eventSource.addEventListener('INCIDENT_STATUS_UPDATED', (e) => {
          try {
            const data = JSON.parse(e.data);
            addNotification({
              id: 'stat_' + Date.now(),
              title: `✓ Status Update: ${data.incidentId || 'Incident'}`,
              message: `Status updated to ${data.status}`,
              type: 'STATUS_UPDATED',
              timestamp: new Date().toLocaleTimeString(),
            });
            window.dispatchEvent(new CustomEvent('waste:incident_update', { detail: data }));
          } catch (err) {
            console.error('Error parsing INCIDENT_STATUS_UPDATED SSE data', err);
          }
        });

        eventSource.addEventListener('NOTIFICATION', (e) => {
          try {
            const data = JSON.parse(e.data);
            addNotification({
              id: data.id || 'notif_' + Date.now(),
              title: data.title || 'System Notification',
              message: data.message || '',
              type: data.type || 'NOTIFICATION',
              timestamp: new Date().toLocaleTimeString(),
            });
          } catch (err) {
            console.error('Error parsing NOTIFICATION SSE data', err);
          }
        });

        eventSource.onerror = () => {
          setConnected(false);
          eventSource?.close();
          // Retry connection after 5 seconds
          retryTimeout = setTimeout(connectSSE, 5000);
        };
      } catch (err) {
        setConnected(false);
        retryTimeout = setTimeout(connectSSE, 5000);
      }
    };

    connectSSE();

    return () => {
      if (eventSource) eventSource.close();
      if (retryTimeout) clearTimeout(retryTimeout);
    };
  }, [isAuthenticated]);

  const addNotification = (notif: LiveNotification) => {
    setNotifications((prev) => [notif, ...prev.slice(0, 4)]);
    setTimeout(() => {
      clearNotification(notif.id);
    }, 6000);
  };

  const clearNotification = (id: string) => {
    setNotifications((prev) => prev.filter((n) => n.id !== id));
  };

  return (
    <LiveEventContext.Provider value={{ notifications, connected, clearNotification }}>
      {children}
      {/* Floating Live Notification Toasts */}
      <div className="fixed bottom-5 right-5 z-50 flex flex-col gap-2.5 max-w-sm pointer-events-none">
        {notifications.map((n) => (
          <div
            key={n.id}
            className="pointer-events-auto p-4 rounded-2xl bg-[#030712]/95 border border-emerald-500/40 text-white shadow-2xl backdrop-blur-xl animate-fade-in flex items-start gap-3 relative overflow-hidden"
          >
            <div className="w-2 h-2 rounded-full bg-emerald-400 animate-ping mt-1.5 shrink-0"></div>
            <div className="flex-1 min-w-0">
              <div className="flex items-center justify-between gap-2">
                <h4 className="text-xs font-extrabold text-white truncate">{n.title}</h4>
                <span className="text-[10px] text-slate-500 font-mono shrink-0">{n.timestamp}</span>
              </div>
              <p className="text-[11px] text-slate-300 mt-0.5 leading-relaxed">{n.message}</p>
            </div>
            <button
              onClick={() => clearNotification(n.id)}
              className="text-slate-400 hover:text-white text-xs cursor-pointer p-1 -mr-1 -mt-1"
            >
              ✕
            </button>
          </div>
        ))}
      </div>
    </LiveEventContext.Provider>
  );
};

export const useLiveEvents = () => useContext(LiveEventContext);
