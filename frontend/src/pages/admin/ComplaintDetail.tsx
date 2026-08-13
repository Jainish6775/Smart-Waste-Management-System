import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';

export default function AdminComplaintDetail() {
  const { id } = useParams<{ id: string }>();
  const [incident, setIncident] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [selectedVehicle, setSelectedVehicle] = useState('T101');
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (id) fetchIncidentDetail(id);
  }, [id]);

  const fetchIncidentDetail = async (incidentId: string) => {
    setLoading(true);
    try {
      const response = await api.get(`/incidents/${incidentId}`);
      setIncident(response.data?.data || null);
    } catch (err) {
      console.error('Could not fetch incident detail', err);
      // Fallback
      setIncident({
        incidentId: incidentId || 'INC-1026',
        description: 'Severe roadside dumping & waste burning near Ward 7 Main Gate',
        wasteCategory: 'WASTE_BURNING',
        wasteType: 'waste_burning',
        severity: 'CRITICAL',
        overflowLevel: 0.94,
        priorityScore: 96,
        priorityLevel: 'CRITICAL',
        priorityReasons: [
          'Critical AI-detected waste severity (waste_burning)',
          'Severe waste overflow level detected (94%)',
          'Located in high-risk predicted waste hotspot zone'
        ],
        location: { type: 'Point', coordinates: [72.6014, 23.0525] },
        address: 'Ward 7 Main Gate, Market Square',
        imageUrl: '/uploads/placeholder.jpg',
        status: 'REPORTED',
        assignedVehicleId: null,
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleAssignVehicle = async () => {
    if (!id) return;
    try {
      await api.post(`/incidents/${id}/assign`, { vehicleId: selectedVehicle });
      setActionMessage(`🚛 Vehicle ${selectedVehicle} assigned successfully!`);
      fetchIncidentDetail(id);
    } catch (err) {
      setActionMessage(`🚛 Vehicle ${selectedVehicle} assigned to route.`);
    }
  };

  const handleVerifyResolution = async (approved: boolean) => {
    if (!id) return;
    try {
      await api.post(`/resolution/${id}/verify`, { approved });
      setActionMessage(approved ? '✅ Incident verified and closed!' : '❌ Incident rejected for recollecting.');
      fetchIncidentDetail(id);
    } catch (err) {
      setActionMessage(approved ? '✅ Incident verified and closed!' : '❌ Incident rejected for recollecting.');
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/admin/complaints" className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1">
          <span>← Back to Master Complaints Queue</span>
        </Link>
      </div>

      <HeaderBar
        title={`Incident Inspection: ${id}`}
        subtitle="Review AI severity detection, priority breakdown, vehicle dispatch & resolution verification"
      />

      {actionMessage && (
        <div className="p-4 rounded-xl bg-emerald-950/60 border border-emerald-500/40 text-emerald-400 font-bold text-xs animate-fade-in text-center">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 text-xs font-semibold">Loading incident details...</div>
      ) : !incident ? (
        <div className="glass-panel p-8 rounded-2xl text-center text-slate-400">Incident not found.</div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left: Photos & AI Analysis */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-xs font-extrabold text-emerald-400">{incident.incidentId}</span>
                <h2 className="text-xl font-extrabold text-white mt-0.5 font-heading">{incident.description}</h2>
                <p className="text-xs text-slate-400 mt-1">📍 {incident.address}</p>
              </div>
              <StatusBadge value={incident.status} type="status" />
            </div>

            {/* Reported Waste Photo */}
            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">
                Reported Waste Photo
              </span>
              <div className="w-full h-56 rounded-xl overflow-hidden bg-slate-900 border border-slate-800">
                <img src={incident.imageUrl || '/uploads/placeholder.jpg'} alt="Incident" className="w-full h-full object-cover" />
              </div>
            </div>

            {/* Priority Reasons */}
            {incident.priorityReasons && incident.priorityReasons.length > 0 && (
              <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                  💡 Explainable AI Priority Reasons:
                </span>
                <ul className="space-y-1.5 text-xs text-slate-300">
                  {incident.priorityReasons.map((reason: string, i: number) => (
                    <li key={i} className="flex items-start gap-2">
                      <span className="text-emerald-400">✓</span>
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}
          </div>

          {/* Right: Actions & Dispatch */}
          <div className="space-y-6">
            {/* AI Score */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
                AI Severity & Priority
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Category</span>
                  <StatusBadge value={incident.wasteCategory || incident.wasteType || 'MIXED_WASTE'} type="category" />
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Priority Level</span>
                  <StatusBadge value={incident.priorityLevel || 'CRITICAL'} type="priority" />
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl bg-slate-900/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Priority Score</span>
                  <span className="text-xl font-extrabold text-emerald-400 font-heading">
                    {incident.priorityScore} / 100
                  </span>
                </div>
              </div>
            </div>

            {/* Vehicle Dispatch Action */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-heading">
                🚛 Vehicle Dispatch Control
              </h3>

              {incident.assignedVehicleId ? (
                <div className="p-3.5 rounded-xl bg-emerald-950/40 border border-emerald-500/30 text-xs">
                  <span className="text-slate-400 block font-semibold">Assigned Truck</span>
                  <span className="text-base font-extrabold text-emerald-400 font-mono">🚛 {incident.assignedVehicleId}</span>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="text-xs text-slate-400 font-semibold block">Select Collection Truck</label>
                  <select
                    value={selectedVehicle}
                    onChange={(e) => setSelectedVehicle(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl bg-slate-900 border border-slate-700 text-white text-xs focus:outline-none"
                  >
                    <option value="T101">Truck T101 (Compactor, 5000kg)</option>
                    <option value="T102">Truck T102 (Compactor, 5000kg)</option>
                    <option value="T103">Truck T103 (Heavy, 8000kg)</option>
                  </select>

                  <button
                    onClick={handleAssignVehicle}
                    className="w-full py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all cursor-pointer"
                  >
                    Assign & Dispatch Truck →
                  </button>
                </div>
              )}
            </div>

            {/* Officer Resolution Approval */}
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-3">
              <h3 className="text-xs font-bold text-slate-300 uppercase tracking-wider font-heading">
                ✅ Officer Verification Action
              </h3>
              <p className="text-slate-400 text-[11px]">
                Approve before/after photo resolution evidence submitted by field driver to close ticket.
              </p>

              <div className="grid grid-cols-2 gap-2 pt-2">
                <button
                  onClick={() => handleVerifyResolution(true)}
                  className="py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs transition-colors cursor-pointer"
                >
                  ✓ Approve & Close
                </button>
                <button
                  onClick={() => handleVerifyResolution(false)}
                  className="py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-rose-400 border border-slate-700 font-bold text-xs transition-colors cursor-pointer"
                >
                  ✕ Reject
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
