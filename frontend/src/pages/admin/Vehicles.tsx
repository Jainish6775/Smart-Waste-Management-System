import React, { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { KPICard } from '../../components/common/KPICard';
import api from '../../services/api';
import type { Vehicle } from '../../types';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [loading, setLoading] = useState(true);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

  // Add Vehicle Modal State
  const [showAddModal, setShowAddModal] = useState(false);
  const [vehicleCode, setVehicleCode] = useState('');
  const [registrationNumber, setRegistrationNumber] = useState('');
  const [vehicleType, setVehicleType] = useState('COMPACTOR_TRUCK');
  const [capacity, setCapacity] = useState(5000);
  const [driverId, setDriverId] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    fetchVehicles();

    const handleLiveUpdate = () => {
      fetchVehicles();
    };

    window.addEventListener('waste:incident_update', handleLiveUpdate);
    return () => window.removeEventListener('waste:incident_update', handleLiveUpdate);
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vehicles');
      const list = response.data?.data || [];
      setVehicles(list);
    } catch (err) {
      console.error('Could not fetch vehicles', err);
    } finally {
      setLoading(false);
    }
  };

  const handleAddVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const payload = {
        vehicleCode: vehicleCode || `T${100 + vehicles.length + 1}`,
        registrationNumber: registrationNumber || `GJ-01-WW-${2000 + vehicles.length}`,
        type: vehicleType,
        capacity: Number(capacity) || 5000,
        driverId: driverId || 'Standby Driver',
        currentLoad: 0,
        status: 'AVAILABLE',
      };

      await api.post('/vehicles', payload);
      setActionAlert(`🚛 New vehicle ${payload.vehicleCode} added to fleet!`);
      setShowAddModal(false);
      setVehicleCode('');
      setRegistrationNumber('');
      setDriverId('');
      fetchVehicles();
      setTimeout(() => setActionAlert(null), 3500);
    } catch {
      setActionAlert('Failed to add vehicle. Please try again.');
      setTimeout(() => setActionAlert(null), 3500);
    } finally {
      setSubmitting(false);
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
      setActionAlert(`Could not update GPS location for ${vehicleId}`);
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
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <div className="flex-1 animate-fade-up">
          <HeaderBar
            title="Fleet Vehicles Tracking"
            subtitle="GPS tracked waste collection truck fleet, payload weight status & driver assignment"
          />
        </div>
        <button
          onClick={() => setShowAddModal(true)}
          className="btn-emerald-glow px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-lg whitespace-nowrap cursor-pointer flex items-center gap-2 self-start sm:self-auto shrink-0"
        >
          <span>＋</span>
          <span>Register Vehicle</span>
        </button>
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

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">
          Loading vehicle fleet...
        </div>
      ) : vehicles.length === 0 ? (
        <div className="glass-panel rounded-2xl border border-slate-800 p-12 text-center space-y-4">
          <span className="text-4xl block">🚛</span>
          <h3 className="text-white font-bold text-base">No Fleet Vehicles Registered</h3>
          <p className="text-slate-400 text-xs max-w-md mx-auto">
            Click "Register Vehicle" to add collection trucks, mini tippers, and compactors to your municipal fleet.
          </p>
          <button
            onClick={() => setShowAddModal(true)}
            className="btn-emerald-glow px-5 py-2.5 rounded-xl text-white font-bold text-xs shadow-lg cursor-pointer"
          >
            ＋ Add First Vehicle
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          {vehicles.map((v, idx) => {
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
          })}
        </div>
      )}

      {/* Add Vehicle Modal */}
      {showAddModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/80 backdrop-blur-sm animate-fade-in">
          <div className="bg-[#0b0f19] border border-slate-700 rounded-2xl max-w-md w-full p-6 shadow-2xl space-y-5 animate-scale-in">
            <div className="flex justify-between items-center border-b border-slate-800 pb-3">
              <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                <span>🚛</span> Register New Fleet Vehicle
              </h3>
              <button
                onClick={() => setShowAddModal(false)}
                className="text-slate-400 hover:text-white cursor-pointer text-sm"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAddVehicle} className="space-y-4 text-xs">
              <div>
                <label className="block text-slate-300 font-semibold mb-1">Vehicle Code</label>
                <input
                  type="text"
                  placeholder="e.g. T104"
                  value={vehicleCode}
                  onChange={(e) => setVehicleCode(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">License Plate / Reg Number</label>
                <input
                  type="text"
                  placeholder="e.g. GJ-01-WW-2026"
                  value={registrationNumber}
                  onChange={(e) => setRegistrationNumber(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white font-mono focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Vehicle Type</label>
                  <select
                    value={vehicleType}
                    onChange={(e) => setVehicleType(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                  >
                    <option value="COMPACTOR_TRUCK">Compactor Truck (5T)</option>
                    <option value="MINI_TIPPER">Mini Tipper (3T)</option>
                    <option value="HEAVY_COMPACTOR">Heavy Compactor (8T)</option>
                    <option value="ELECTRIC_COLLECTOR">Electric Van (2T)</option>
                  </select>
                </div>

                <div>
                  <label className="block text-slate-300 font-semibold mb-1">Capacity (KG)</label>
                  <input
                    type="number"
                    value={capacity}
                    onChange={(e) => setCapacity(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white font-mono focus:outline-none focus:border-emerald-500"
                  />
                </div>
              </div>

              <div>
                <label className="block text-slate-300 font-semibold mb-1">Assigned Driver</label>
                <input
                  type="text"
                  placeholder="e.g. driver@domain.com or Driver Name"
                  value={driverId}
                  onChange={(e) => setDriverId(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl bg-[#030712] border border-slate-700 text-white focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setShowAddModal(false)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={submitting}
                  className="btn-emerald-glow px-5 py-2 rounded-xl text-white font-bold cursor-pointer"
                >
                  {submitting ? 'Registering...' : 'Register Vehicle'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
