import { useEffect, useState } from 'react';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import { DataTable } from '../../components/common/DataTable';
import { Link } from 'react-router-dom';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function Complaints() {
  const [incidents, setIncidents] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterCategory, setFilterCategory] = useState<string>('ALL');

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
      // Fallback demo list
      setIncidents([
        {
          id: '1',
          incidentId: 'INC-1026',
          userId: 'citizen@nirvana.demo',
          description: 'Severe roadside dumping & waste burning near Ward 7 Main Gate',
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
          description: 'Roadside dumping pile near station exit',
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
        {
          id: '4',
          incidentId: 'INC-982',
          userId: 'citizen@nirvana.demo',
          description: 'Plastic waste pile near park entrance',
          wasteCategory: 'PLASTIC_WASTE',
          wasteType: 'plastic_waste',
          severity: 'MEDIUM',
          overflowLevel: 0.55,
          priorityScore: 48,
          priorityLevel: 'MEDIUM',
          location: { type: 'Point', coordinates: [72.5900, 23.0400] },
          address: 'Sector 12 Avenue',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'RESOLVED',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        },
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredIncidents = filterCategory === 'ALL'
    ? incidents
    : incidents.filter((i) => (i.wasteCategory || i.wasteType) === filterCategory);

  const columns = [
    {
      header: 'Incident ID',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-mono font-extrabold text-emerald-400 font-heading">{row.incidentId}</span>
          <span className="text-[11px] text-slate-400 block font-mono">{new Date(row.createdAt).toLocaleDateString()}</span>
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
          <span className="font-mono font-extrabold text-emerald-400 text-sm font-heading">{row.priorityScore}/100</span>
        </div>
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
          className="px-3 py-1.5 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all"
        >
          Inspect →
        </Link>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Municipal Waste Complaints Management"
        subtitle="Live incident list from MongoDB — auto-prioritized by AI severity, overflow level & hotspot predictions"
      />

      {/* Category Filter Pills */}
      <div className="flex flex-wrap items-center gap-2 glass-panel p-4 rounded-xl border border-slate-800 shadow-xl">
        <span className="text-xs font-bold text-slate-400 mr-2 uppercase tracking-wider">Filter Category:</span>
        {['ALL', 'OVERFLOWING_BIN', 'ROADSIDE_DUMPING', 'WASTE_BURNING', 'PLASTIC_WASTE'].map((cat) => (
          <button
            key={cat}
            onClick={() => setFilterCategory(cat)}
            className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
              filterCategory === cat
                ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40'
                : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
            }`}
          >
            {cat.replace(/_/g, ' ')}
          </button>
        ))}
      </div>

      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white font-heading">Total Complaints ({filteredIncidents.length})</h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading complaint database...</div>
        ) : (
          <DataTable data={filteredIncidents} columns={columns} emptyMessage="No complaints match selected category." />
        )}
      </div>
    </div>
  );
}
