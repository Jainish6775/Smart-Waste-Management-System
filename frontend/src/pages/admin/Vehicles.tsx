import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import api from '../../services/api';

export default function Vehicles() {
  const [vehicles, setVehicles] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchVehicles();
  }, []);

  const fetchVehicles = async () => {
    setLoading(true);
    try {
      const response = await api.get('/vehicles');
      const list = response.data?.data || [];
      setVehicles(list.length > 0 ? list : [
        {
          id: 'v1',
          vehicleCode: 'T101',
          registrationNumber: 'GJ-01-NW-1001',
          driverName: 'Fleet Driver T101',
          type: 'COMPACTOR_TRUCK',
          capacity: 5000,
          currentLoad: 2400,
          fuelLevel: 92.5,
          status: 'ASSIGNED',
          currentLocation: { coordinates: [72.5700, 23.0200] },
        },
        {
          id: 'v2',
          vehicleCode: 'T102',
          registrationNumber: 'GJ-01-NW-1002',
          driverName: 'Fleet Driver T102',
          type: 'COMPACTOR_TRUCK',
          capacity: 5000,
          currentLoad: 0,
          fuelLevel: 85.0,
          status: 'AVAILABLE',
          currentLocation: { coordinates: [72.5800, 23.0300] },
        },
        {
          id: 'v3',
          vehicleCode: 'T103',
          registrationNumber: 'GJ-01-NW-1003',
          driverName: 'Fleet Driver T103',
          type: 'HEAVY_TRUCK',
          capacity: 8000,
          currentLoad: 0,
          fuelLevel: 98.0,
          status: 'AVAILABLE',
          currentLocation: { coordinates: [72.6000, 23.0500] },
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const simulateVehicleLocationUpdate = async (vehicleCode: string) => {
    try {
      await api.post(`/vehicles/${vehicleCode}/location`, null, {
        params: { longitude: 72.5720, latitude: 23.0230 },
      });
      fetchVehicles();
    } catch (err) {
      console.error('Update vehicle location failed', err);
    }
  };

  const columns = [
    {
      header: 'Vehicle Code',
      accessor: (row: any) => (
        <div>
          <span className="font-mono font-extrabold text-emerald-400 font-heading text-sm">🚛 {row.vehicleCode}</span>
          <span className="text-[11px] text-slate-400 block font-mono">{row.registrationNumber}</span>
        </div>
      ),
    },
    {
      header: 'Driver & Type',
      accessor: (row: any) => (
        <div>
          <span className="font-bold text-white text-xs block">{row.driverName || 'Assigned Driver'}</span>
          <span className="text-[11px] text-slate-400 font-mono">{row.type || 'COMPACTOR_TRUCK'}</span>
        </div>
      ),
    },
    {
      header: 'Capacity Load',
      accessor: (row: any) => (
        <div className="w-36 space-y-1">
          <div className="flex justify-between text-[11px] font-mono text-slate-300">
            <span>{row.currentLoad || 0} / {row.capacity} kg</span>
            <span>{Math.round(((row.currentLoad || 0) / row.capacity) * 100)}%</span>
          </div>
          <div className="w-full h-1.5 rounded-full bg-slate-800 overflow-hidden">
            <div
              className="h-full bg-gradient-to-r from-emerald-500 to-teal-400 rounded-full"
              style={{ width: `${Math.round(((row.currentLoad || 0) / row.capacity) * 100)}%` }}
            ></div>
          </div>
        </div>
      ),
    },
    {
      header: 'Status',
      accessor: (row: any) => <StatusBadge value={row.status} type="status" />,
    },
    {
      header: 'Actions',
      accessor: (row: any) => (
        <button
          onClick={() => simulateVehicleLocationUpdate(row.vehicleCode)}
          className="px-3 py-1.5 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-400 border border-sky-500/30 text-xs font-bold transition-all cursor-pointer"
        >
          🛰️ Ping GPS
        </button>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Fleet Vehicles & Capacity Management"
        subtitle="Live collection truck fleet tracking, capacity constraint monitoring & GPS telemetry"
      />

      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        <div className="flex items-center justify-between">
          <span className="text-xs font-bold text-slate-300 uppercase tracking-wider">
            🚛 Active Municipal Fleet ({vehicles.length})
          </span>
          <span className="demo-badge text-[10px]">CAPACITY CONSTRAINT MONITOR</span>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading vehicle fleet from MongoDB...</div>
        ) : (
          <DataTable data={vehicles} columns={columns} emptyMessage="No vehicles found." />
        )}
      </div>
    </div>
  );
}
