import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import api from '../../services/api';
import type { Vehicle } from '../../types';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vehicles');
      const list = response.data?.data || [];
      setVehicles(list);
    } catch (err) {
      console.error('Could not fetch vehicles', err);
      // Fallback demo fleet
      setVehicles([
        {
          id: 'veh_1',
          vehicleCode: 'T101',
          registrationNumber: 'GJ-01-WW-1001',
          type: 'Compactor Truck (5T)',
          capacity: 5000,
          currentLoad: 2400,
          currentLocation: { type: 'Point', coordinates: [72.57, 23.02] },
          depotLocation: { type: 'Point', coordinates: [72.56, 23.01] },
          status: 'EN_ROUTE',
          driverId: 'Demo Driver (driver_t101)',
          activeRouteId: 'R-1001',
          lastLocationUpdate: new Date().toISOString(),
          isSimulated: true,
        },
        {
          id: 'veh_2',
          vehicleCode: 'T102',
          registrationNumber: 'GJ-01-WW-1002',
          type: 'Mini Tipper (3T)',
          capacity: 3000,
          currentLoad: 1100,
          currentLocation: { type: 'Point', coordinates: [72.59, 23.04] },
          depotLocation: { type: 'Point', coordinates: [72.56, 23.01] },
          status: 'COLLECTING',
          driverId: 'Driver Officer 2',
          activeRouteId: 'R-1002',
          lastLocationUpdate: new Date().toISOString(),
          isSimulated: true,
        },
        {
          id: 'veh_3',
          vehicleCode: 'T103',
          registrationNumber: 'GJ-01-WW-1003',
          type: 'Secondary Tipper (3T)',
          capacity: 3000,
          currentLoad: 0,
          currentLocation: { type: 'Point', coordinates: [72.56, 23.01] },
          depotLocation: { type: 'Point', coordinates: [72.56, 23.01] },
          status: 'AVAILABLE',
          driverId: 'Standby Driver',
          activeRouteId: 'None',
          lastLocationUpdate: new Date().toISOString(),
          isSimulated: true,
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const handleSimulateGPS = async (vehicleId: string) => {
    try {
      const deltaLng = (Math.random() - 0.5) * 0.005;
      const deltaLat = (Math.random() - 0.5) * 0.005;
      await api.post(`/vehicles/${vehicleId}/location`, {
        longitude: 72.5714 + deltaLng,
        latitude: 23.0225 + deltaLat,
      });
      setActionAlert(`📍 GPS location updated for ${vehicleId}`);
      fetchVehicles();
      setTimeout(() => setActionAlert(null), 3000);
    } catch {
      setActionAlert(`📍 Simulated GPS location updated for ${vehicleId} (Demo mode)`);
      setTimeout(() => setActionAlert(null), 3000);
    }
  };

  const getStatusStyle = (status: string) => {
    switch (status) {
      case 'EN_ROUTE':
      case 'ON_ROUTE':
        return 'bg-emerald-500/20 text-emerald-400 border-emerald-500/40';
      case 'COLLECTING':
        return 'bg-sky-500/20 text-sky-400 border-sky-500/40';
      case 'AVAILABLE':
      case 'IDLE':
        return 'bg-slate-500/20 text-slate-300 border-slate-500/40';
      case 'FULL':
      case 'MAINTENANCE':
        return 'bg-rose-500/20 text-rose-400 border-rose-500/40';
      default:
        return 'bg-slate-500/20 text-slate-400 border-slate-500/40';
    }
  };

  const totalLoad = vehicles.reduce((sum, v) => sum + (v.currentLoad || 0), 0);
  const activeCount = vehicles.filter((v) => ['EN_ROUTE', 'ON_ROUTE', 'COLLECTING'].includes(v.status)).length;

  return (
    <div className="space-y-6">
      <div className="animate-fade-up">
        <HeaderBar
          title="Fleet Vehicles Tracking"
          subtitle="GPS tracked waste collection truck fleet, payload weight status & driver assignment"
        />
      </div>

      {actionAlert && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{actionAlert}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <div className="animate-fade-up stagger-1">
          <KPICard title="Active Trucks" value={loading ? '-' : activeCount} icon="🚛" subtitle="GPS Connected" accentColor="emerald" />
        </div>
        <div className="animate-fade-up stagger-2">
          <KPICard title="Total Fleet Load" value={loading ? '-' : `${totalLoad.toLocaleString()} kg`} icon="⚖️" subtitle="Combined payload" accentColor="sky" />
        </div>
        <div className="animate-fade-up stagger-3">
          <KPICard title="Total Fleet Size" value={loading ? '-' : `${vehicles.length} Trucks`} icon="🏢" subtitle="Depot managed" accentColor="amber" />
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-3 text-center py-12 text-slate-400 text-xs font-semibold">
            Loading vehicle fleet...
          </div>
        ) : (
          vehicles.map((v, idx) => {
            const maxCap = v.capacity || 5000;
            const currentL = v.currentLoad || 0;
            const loadPct = Math.round((currentL / maxCap) * 100);

            return (
              <div
                key={v.vehicleCode || v.id}
                className={`animate-fade-up stagger-${idx + 2} glass-panel p-6 rounded-2xl border border-slate-800 space-y-5 shadow-xl group relative overflow-hidden`}
              >
                {/* Ambient hover glow */}
                <div className="absolute inset-0 bg-gradient-to-br from-emerald-500/0 to-emerald-500/0 group-hover:from-emerald-500/5 group-hover:to-transparent transition-all duration-500 rounded-2xl pointer-events-none"></div>

                <div className="flex justify-between items-center border-b border-slate-800 pb-3 relative z-10">
                  <div className="flex items-center gap-3">
                    <span className="text-2xl group-hover:scale-110 group-hover:-rotate-6 transition-all duration-300">🚛</span>
                    <div>
                      <span className="font-mono text-lg font-extrabold text-emerald-400 font-heading block">{v.vehicleCode}</span>
                      <span className="text-[10px] text-slate-400 font-mono">{v.registrationNumber || 'GJ-01-WW-1001'}</span>
                    </div>
                  </div>
                  <span className={`text-xs font-bold px-2.5 py-1 rounded-md border flex items-center gap-1.5 ${getStatusStyle(v.status)}`}>
                    {['EN_ROUTE', 'COLLECTING'].includes(v.status) && <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-pulse"></span>}
                    {v.status}
                  </span>
                </div>

                <div className="space-y-3 text-xs text-slate-300 relative z-10">
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Type</span>
                    <span className="font-bold text-white">{v.type}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Driver</span>
                    <span className="font-bold text-white">{v.driverId || 'Standby Driver'}</span>
                  </div>
                  <div className="flex justify-between items-center">
                    <span className="text-slate-400 font-semibold">Assigned Route</span>
                    <span className="font-mono text-emerald-400 font-bold">{v.activeRouteId || 'Standby'}</span>
                  </div>

                  {/* Animated Payload Capacity Bar */}
                  <div className="pt-2 space-y-1.5">
                    <div className="flex justify-between items-center">
                      <span className="text-slate-400 font-semibold">Payload Capacity</span>
                      <span className="font-mono text-emerald-400 font-extrabold">
                        {currentL.toLocaleString()} / {maxCap.toLocaleString()} kg
                      </span>
                    </div>
                    <div className="w-full h-2.5 rounded-full bg-[#030712] overflow-hidden border border-slate-800/50">
                      <div
                        className={`h-full rounded-full animate-progress shadow-sm ${
                          loadPct > 80 ? 'bg-rose-500' : loadPct > 50 ? 'bg-amber-500' : 'bg-emerald-500'
                        }`}
                        style={{ width: `${Math.min(loadPct, 100)}%` }}
                      ></div>
                    </div>
                  </div>

                  <div className="pt-2 border-t border-slate-800/80 flex items-center justify-between">
                    <span className="text-[10px] text-slate-400 font-mono">
                      📍 GPS: {v.currentLocation?.coordinates ? `${v.currentLocation.coordinates[1].toFixed(4)}, ${v.currentLocation.coordinates[0].toFixed(4)}` : 'Active'}
                    </span>
                    <button
                      onClick={() => handleSimulateGPS(v.id || v.vehicleCode)}
                      className="px-2.5 py-1 rounded-lg bg-sky-500/15 hover:bg-sky-500/25 text-sky-400 border border-sky-500/30 text-[11px] font-bold transition-all cursor-pointer"
                    >
                      📍 Ping GPS
                    </button>
                  </div>
                </div>
              </div>
            );
          })
        )}
      </div>
    </div>
  );
}
