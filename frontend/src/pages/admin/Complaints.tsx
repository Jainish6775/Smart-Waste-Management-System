import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function Complaints() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState('ALL');

  useEffect(() => {
    fetchIncidents();
  }, []);

  const fetchIncidents = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const list = response.data?.data?.content || response.data?.data || [];
      setIncidents(list);
    } catch (err) {
      console.error('Could not fetch incidents', err);
      // Fallback list
      setIncidents([
        {
          id: '1',
          incidentId: 'INC-1026',
          userId: 'citizen@nirvana.demo',
          description: 'Severe roadside dumping & waste burning near Ward 7',
          wasteCategory: 'WASTE_BURNING',
          wasteType: 'waste_burning',
          severity: 'CRITICAL',
          overflowLevel: 0.94,
          priorityScore: 96,
          priorityLevel: 'CRITICAL',
          location: { type: 'Point', coordinates: [72.6014, 23.0525] },
          address: 'Ward 7 Main Gate, Market Square',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'REPORTED',
          createdAt: new Date().toISOString(),
        },
        {
          id: '2',
          incidentId: 'INC-1024',
          userId: 'citizen@nirvana.demo',
          description: 'Overflowing garbage bin spill near main market entrance',
          wasteCategory: 'OVERFLOWING_BIN',
          wasteType: 'overflowing_bin',
          severity: 'HIGH',
          overflowLevel: 0.88,
          priorityScore: 92,
          priorityLevel: 'CRITICAL',
          location: { type: 'Point', coordinates: [72.5714, 23.0225] },
          address: 'Market Road, Ward 1',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'ASSIGNED',
          assignedVehicleId: 'T101',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '3',
          incidentId: 'INC-1025',
          userId: 'citizen@nirvana.demo',
          description: 'Roadside dumping near station exit',
          wasteCategory: 'ROADSIDE_DUMPING',
          wasteType: 'roadside_dumping',
          severity: 'HIGH',
          overflowLevel: 0.74,
          priorityScore: 84,
          priorityLevel: 'HIGH',
          location: { type: 'Point', coordinates: [72.5814, 23.0325] },
          address: 'Station Road, Ward 3',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'ASSIGNED',
          assignedVehicleId: 'T102',
          createdAt: new Date(Date.now() - 7200000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const assignVehicleToIncident = async (incidentId: string, vehicleCode: string) => {
    try {
      await api.post(`/incidents/${incidentId}/assign`, { vehicleId: vehicleCode });
      fetchIncidents();
    } catch (err) {
      console.error('Assign vehicle failed', err);
    }
  };

  const filtered = statusFilter === 'ALL'
    ? incidents
    : incidents.filter((i) => i.status === statusFilter);

  const columns = [
    {
      header: 'Incident ID',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-mono font-bold text-emerald-400 font-heading">{row.incidentId}</span>
          <span className="text-[11px] text-slate-400 block font-mono">
            {new Date(row.createdAt).toLocaleDateString()}
          </span>
        </div>
      ),
    },
    {
      header: 'Description & Address',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-bold text-white text-xs block">{row.description}</span>
          <span className="text-[11px] text-slate-400 font-mono">📍 {row.address}</span>
        </div>
      ),
    },
    {
      header: 'Category',
      accessor: (row: Complaint) => <StatusBadge value={row.wasteCategory || row.wasteType || 'MIXED_WASTE'} type="category" />,
    },
    {
      header: 'Priority Score',
      accessor: (row: Complaint) => (
        <div className="flex items-center gap-2">
          <StatusBadge value={row.priorityLevel || (row.priorityScore >= 90 ? 'CRITICAL' : 'HIGH')} type="priority" />
          <span className="font-mono font-bold text-emerald-400 text-sm font-heading">{row.priorityScore}/100</span>
        </div>
      ),
    },
    {
      header: 'Assigned Vehicle',
      accessor: (row: Complaint) => (
        row.assignedVehicleId ? (
          <span className="font-mono font-bold text-sky-400 text-xs bg-sky-950/60 px-2 py-1 rounded border border-sky-500/30">
            🚛 {row.assignedVehicleId}
          </span>
        ) : (
          <select
            defaultValue=""
            onChange={(e) => {
              if (e.target.value) assignVehicleToIncident(row.incidentId, e.target.value);
            }}
            className="px-2 py-1 rounded bg-slate-900 border border-slate-700 text-xs text-slate-300 focus:outline-none"
          >
            <option value="" disabled>+ Assign Vehicle</option>
            <option value="T101">Truck T101 (Compactor)</option>
            <option value="T102">Truck T102 (Compactor)</option>
            <option value="T103">Truck T103 (Heavy)</option>
          </select>
        )
      ),
    },
    {
      header: 'Status',
      accessor: (row: Complaint) => <StatusBadge value={row.status} type="status" />,
    },
    {
      header: 'Action',
      accessor: (row: Complaint) => (
        <Link
          to={`/admin/complaints/${row.incidentId}`}
          className="px-3 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all"
        >
          Inspect →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Master Incident Management Queue"
        subtitle="Filter, inspect, assign fleet collection vehicles & verify citizen resolution reports"
      />

      {/* Filter Tabs */}
      <div className="flex flex-wrap items-center justify-between gap-4 glass-panel p-4 rounded-xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'REPORTED', 'ASSIGNED', 'RESOLVED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                statusFilter === st
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40'
                  : 'bg-slate-900 hover:bg-slate-800 text-slate-400 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <div className="text-xs text-slate-400 font-semibold">
          Total Incidents: <span className="text-white font-mono">{filtered.length}</span>
        </div>
      </div>

      {/* Incident Data Table */}
      <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading incidents from MongoDB...</div>
        ) : (
          <DataTable data={filtered} columns={columns} emptyMessage="No complaints match current filter." />
        )}
      </div>
    </div>
  );
}
