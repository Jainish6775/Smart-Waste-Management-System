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
  const [filterStatus, setFilterStatus] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Dispatch Modal State
  const [selectedIncident, setSelectedIncident] = useState<Complaint | null>(null);
  const [selectedVehicleId, setSelectedVehicleId] = useState('T101');
  const [dispatchLoading, setDispatchLoading] = useState(false);
  const [actionAlert, setActionAlert] = useState<string | null>(null);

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
          location: { type: 'Point', coordinates: [72.59, 23.04] },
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

  const handleUpdateStatus = async (id: string, newStatus: string) => {
    try {
      await api.patch(`/incidents/${id}/status`, { status: newStatus });
      setActionAlert(`Status for ${id} updated to ${newStatus}`);
      setIncidents((prev) =>
        prev.map((i) => (i.id === id || i.incidentId === id ? { ...i, status: newStatus as any } : i))
      );
      setTimeout(() => setActionAlert(null), 3000);
    } catch {
      setActionAlert(`Status updated to ${newStatus} (Demo mode)`);
      setIncidents((prev) =>
        prev.map((i) => (i.id === id || i.incidentId === id ? { ...i, status: newStatus as any } : i))
      );
      setTimeout(() => setActionAlert(null), 3000);
    }
  };

  const handleAssignVehicle = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedIncident) return;

    setDispatchLoading(true);
    try {
      await api.post(`/incidents/${selectedIncident.id || selectedIncident.incidentId}/assign`, {
        vehicleId: selectedVehicleId,
        driverId: selectedVehicleId === 'T101' ? 'driver@nirvana.demo' : 'driver2@nirvana.demo',
        routeId: selectedVehicleId === 'T101' ? 'R-1001' : 'R-1002',
      });
      setActionAlert(`Vehicle ${selectedVehicleId} assigned to ${selectedIncident.incidentId || selectedIncident.id}`);
      setIncidents((prev) =>
        prev.map((i) =>
          i.id === selectedIncident.id || i.incidentId === selectedIncident.incidentId
            ? { ...i, status: 'ASSIGNED', assignedVehicleId: selectedVehicleId }
            : i
        )
      );
      setSelectedIncident(null);
      setTimeout(() => setActionAlert(null), 3000);
    } catch {
      setActionAlert(`Vehicle ${selectedVehicleId} assigned (Demo mode)`);
      setIncidents((prev) =>
        prev.map((i) =>
          i.id === selectedIncident.id || i.incidentId === selectedIncident.incidentId
            ? { ...i, status: 'ASSIGNED', assignedVehicleId: selectedVehicleId }
            : i
        )
      );
      setSelectedIncident(null);
      setTimeout(() => setActionAlert(null), 3000);
    } finally {
      setDispatchLoading(false);
    }
  };

  const filteredIncidents = incidents.filter((i) => {
    const matchCategory = filterCategory === 'ALL' || (i.wasteCategory || i.wasteType) === filterCategory;
    const matchStatus = filterStatus === 'ALL' || i.status === filterStatus;
    const matchSearch =
      !searchQuery ||
      i.description?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.address?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      i.incidentId?.toLowerCase().includes(searchQuery.toLowerCase());
    return matchCategory && matchStatus && matchSearch;
  });

  const columns = [
    {
      header: 'Incident ID',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-mono font-extrabold text-emerald-400 font-heading">{row.incidentId || row.id}</span>
          <span className="text-[11px] text-slate-400 block font-mono">{new Date(row.createdAt).toLocaleDateString()}</span>
        </div>
      ),
    },
    {
      header: 'Description & Address',
      accessor: (row: Complaint) => (
        <div>
          <span className="font-bold text-white text-xs block">{row.description}</span>
          <span className="text-[11px] text-slate-400 font-mono">📍 {row.address || 'Smart City Area'}</span>
        </div>
      ),
    },
    {
      header: 'Category & Severity',
      accessor: (row: Complaint) => (
        <div className="flex flex-col gap-1">
          <StatusBadge value={row.wasteCategory || row.wasteType || 'MIXED_WASTE'} type="category" />
          <div className="flex items-center gap-1.5 text-[11px]">
            <StatusBadge value={row.severity || (row.priorityScore >= 90 ? 'CRITICAL' : 'HIGH')} type="priority" />
            <span className="text-slate-400 font-mono">{Math.round((row.overflowLevel || 0.8) * 100)}%</span>
          </div>
        </div>
      ),
    },
    {
      header: 'Priority Score',
      accessor: (row: Complaint) => (
        <div className="flex items-center gap-1.5">
          <span className="font-mono font-extrabold text-emerald-400 text-base font-heading">{row.priorityScore}</span>
          <span className="text-[10px] text-slate-500 font-bold">/ 100</span>
        </div>
      ),
    },
    {
      header: 'Status & Vehicle',
      accessor: (row: Complaint) => (
        <div className="space-y-1.5">
          <select
            value={row.status}
            onChange={(e) => handleUpdateStatus(row.id || row.incidentId, e.target.value)}
            className="text-[11px] font-bold px-2 py-1 rounded-lg bg-[#030712] border border-slate-700 text-white focus:outline-none focus:border-emerald-500 cursor-pointer block"
          >
            <option value="REPORTED">REPORTED</option>
            <option value="ASSIGNED">ASSIGNED</option>
            <option value="IN_PROGRESS">IN_PROGRESS</option>
            <option value="COLLECTED">COLLECTED</option>
            <option value="RESOLVED">RESOLVED</option>
            <option value="CLOSED">CLOSED</option>
          </select>
          {row.assignedVehicleId && (
            <span className="block text-[11px] font-mono text-sky-400 font-bold">
              🚛 {row.assignedVehicleId}
            </span>
          )}
        </div>
      ),
    },
    {
      header: 'Actions',
      accessor: (row: Complaint) => (
        <div className="flex items-center gap-2">
          <button
            onClick={() => setSelectedIncident(row)}
            className="px-2.5 py-1 rounded-lg bg-sky-500/20 hover:bg-sky-500/30 text-sky-300 border border-sky-500/40 text-xs font-bold transition-all cursor-pointer"
            title="Dispatch Fleet Vehicle"
          >
            🚛 Assign
          </button>
          <Link
            to={`/admin/complaints/${row.id || row.incidentId}`}
            className="px-2.5 py-1 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all"
          >
            Inspect →
          </Link>
        </div>
      ),
    },
  ];

  return (
    <div className="space-y-6">
      <HeaderBar
        title="Municipal Waste Complaints Management"
        subtitle="Live incident list from MongoDB — auto-prioritized by AI severity, overflow level & hotspot predictions"
      />

      {actionAlert && (
        <div className="p-3.5 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg animate-fade-in flex items-center gap-2">
          <span>✓</span>
          <span>{actionAlert}</span>
        </div>
      )}

      {/* Filter & Search Bar */}
      <div className="glass-panel p-4 rounded-xl border border-slate-800 space-y-3 shadow-xl">
        <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="text-xs font-bold text-slate-400 mr-1 uppercase tracking-wider">Status:</span>
            {['ALL', 'REPORTED', 'ASSIGNED', 'IN_PROGRESS', 'COLLECTED', 'RESOLVED'].map((st) => (
              <button
                key={st}
                onClick={() => setFilterStatus(st)}
                className={`px-3 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                  filterStatus === st
                    ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40'
                    : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
                }`}
              >
                {st}
              </button>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <input
              type="text"
              placeholder="Search by ID, keyword, address..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full sm:w-64 px-3 py-1.5 rounded-xl bg-[#030712] border border-slate-800 text-white placeholder-slate-500 text-xs focus:outline-none focus:border-emerald-500 font-medium"
            />
          </div>
        </div>

        <div className="pt-2 border-t border-slate-800/80 flex flex-wrap items-center gap-1.5">
          <span className="text-xs font-bold text-slate-400 mr-1 uppercase tracking-wider">Category:</span>
          {['ALL', 'OVERFLOWING_BIN', 'ROADSIDE_DUMPING', 'WASTE_BURNING', 'PLASTIC_WASTE'].map((cat) => (
            <button
              key={cat}
              onClick={() => setFilterCategory(cat)}
              className={`px-2.5 py-1 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                filterCategory === cat
                  ? 'bg-sky-500 text-slate-950 shadow-md shadow-sky-950/40'
                  : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {cat.replace(/_/g, ' ')}
            </button>
          ))}
        </div>
      </div>

      <div className="glass-panel rounded-2xl p-6 border border-slate-800 space-y-4 shadow-xl">
        <div className="flex items-center justify-between">
          <h2 className="text-lg font-bold text-white font-heading">
            Total Complaints ({filteredIncidents.length})
          </h2>
        </div>

        {loading ? (
          <div className="text-center py-8 text-slate-400 text-xs font-semibold">Loading complaint database...</div>
        ) : (
          <DataTable data={filteredIncidents} columns={columns} emptyMessage="No complaints match selected filter criteria." />
        )}
      </div>

      {/* Assign Vehicle Dialog */}
      {selectedIncident && (
        <div className="fixed inset-0 z-50 bg-black/70 backdrop-blur-sm flex items-center justify-center p-4 animate-fade-in">
          <div className="bg-[#0b0f19] border border-emerald-500/40 w-full max-w-md p-6 rounded-2xl shadow-2xl space-y-5 animate-scale-in">
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <span className="text-2xl">🚛</span>
                <div>
                  <h3 className="text-base font-bold text-white font-heading">
                    Assign Truck to {selectedIncident.incidentId || selectedIncident.id}
                  </h3>
                  <p className="text-xs text-slate-400">{selectedIncident.address}</p>
                </div>
              </div>
              <button
                onClick={() => setSelectedIncident(null)}
                className="w-7 h-7 rounded-full bg-slate-800 text-slate-400 hover:text-white flex items-center justify-center text-xs font-bold cursor-pointer"
              >
                ✕
              </button>
            </div>

            <form onSubmit={handleAssignVehicle} className="space-y-4">
              <div>
                <label className="block text-xs font-bold text-slate-300 uppercase tracking-wider mb-2">
                  Select Fleet Vehicle
                </label>
                <div className="space-y-2">
                  {[
                    { id: 'T101', name: 'Compactor Truck (5T)', load: '48% Load', driver: 'driver@nirvana.demo' },
                    { id: 'T102', name: 'Mini Tipper (3T)', load: '36% Load', driver: 'driver2@nirvana.demo' },
                    { id: 'T103', name: 'Secondary Tipper (3T)', load: '0% Load', driver: 'driver3@nirvana.demo' },
                  ].map((v) => (
                    <button
                      type="button"
                      key={v.id}
                      onClick={() => setSelectedVehicleId(v.id)}
                      className={`w-full p-3 rounded-xl border text-left transition-all cursor-pointer flex items-center justify-between ${
                        selectedVehicleId === v.id
                          ? 'border-emerald-500 bg-emerald-500/10 text-emerald-300'
                          : 'border-slate-800 bg-[#030712] text-slate-300 hover:border-slate-700'
                      }`}
                    >
                      <div>
                        <span className="font-mono font-bold block">🚛 Vehicle {v.id}</span>
                        <span className="text-[11px] text-slate-400">{v.name} • {v.driver}</span>
                      </div>
                      <span className="text-xs font-mono font-bold text-emerald-400">{v.load}</span>
                    </button>
                  ))}
                </div>
              </div>

              <div className="flex justify-end gap-2 pt-3 border-t border-slate-800">
                <button
                  type="button"
                  onClick={() => setSelectedIncident(null)}
                  className="px-4 py-2 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-bold cursor-pointer"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={dispatchLoading}
                  className="btn-emerald-glow px-5 py-2 rounded-xl text-white text-xs font-bold cursor-pointer"
                >
                  {dispatchLoading ? 'Assigning...' : `Confirm Assign ${selectedVehicleId}`}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
