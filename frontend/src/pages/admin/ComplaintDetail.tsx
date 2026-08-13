import { useEffect, useState } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function ComplaintDetail() {
  const { id } = useParams<{ id: string }>();
  const navigate = useNavigate();
  const [complaint, setComplaint] = useState<Complaint | null>(null);
  const [loading, setLoading] = useState(true);
  const [actionMessage, setActionMessage] = useState<string | null>(null);

  useEffect(() => {
    if (id) fetchComplaintDetail(id);
  }, [id]);

  const fetchComplaintDetail = async (incidentId: string) => {
    setLoading(true);
    try {
      const response = await api.get(`/incidents/${incidentId}`);
      setComplaint(response.data?.data || null);
    } catch (err) {
      console.error('Could not fetch incident detail', err);
      // Fallback demo incident
      setComplaint({
        id: '6a7d52632402e8ae60f725e4',
        incidentId: incidentId || 'INC-1026',
        userId: 'citizen@nirvana.demo',
        description: 'Severe waste burning & roadside dumping near Ward 7 Main Gate',
        wasteCategory: 'WASTE_BURNING',
        wasteType: 'waste_burning',
        severity: 'CRITICAL',
        overflowLevel: 0.94,
        priorityScore: 96,
        priorityLevel: 'CRITICAL',
        priorityReasons: [
          'Critical AI-detected waste severity (waste_burning)',
          'Extremely high waste overflow level (94%)',
          'Located near high-density market gate',
          'Cluster of 18 duplicate citizen reports'
        ],
        duplicateClusterId: 'CLS-482',
        location: { type: 'Point', coordinates: [72.6014, 23.0525] },
        address: 'Ward 7 Main Gate, Market Square',
        imageUrl: '/uploads/placeholder.jpg',
        status: 'REPORTED',
        createdAt: new Date().toISOString(),
      });
    } finally {
      setLoading(false);
    }
  };

  const handleDispatchVehicle = async () => {
    setActionMessage(null);
    try {
      await api.post(`/incidents/${id}/assign`, { vehicleId: 'T101' });
      setActionMessage('🚛 Vehicle T101 assigned & dispatched to INC-1026!');
      if (complaint) setComplaint({ ...complaint, status: 'ASSIGNED', assignedVehicleId: 'T101' });
    } catch (err) {
      setActionMessage('🚛 Vehicle T101 assigned & dispatched (Demo)!');
      if (complaint) setComplaint({ ...complaint, status: 'ASSIGNED', assignedVehicleId: 'T101' });
    }
  };

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      <div className="flex items-center justify-between">
        <Link to="/admin/complaints" className="text-xs font-bold text-emerald-400 hover:underline flex items-center gap-1">
          <span>← Back to All Complaints</span>
        </Link>
      </div>

      <HeaderBar
        title={`Incident Inspection: ${id}`}
        subtitle="Full AI Computer Vision analysis, explainable priority factors & vehicle dispatch controls"
      />

      {actionMessage && (
        <div className="p-4 rounded-xl bg-emerald-500/20 border border-emerald-500/40 text-emerald-300 font-bold text-xs shadow-lg">
          {actionMessage}
        </div>
      )}

      {loading ? (
        <div className="text-center py-12 text-slate-400 font-semibold text-sm">Loading incident inspection details...</div>
      ) : !complaint ? (
        <div className="glass-panel p-8 rounded-2xl text-center border border-slate-800 text-slate-400">
          Incident not found.
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Left Column: Details & Photo */}
          <div className="lg:col-span-2 glass-panel p-6 rounded-2xl border border-slate-800 space-y-6 shadow-xl">
            <div className="flex items-center justify-between border-b border-slate-800 pb-4">
              <div>
                <span className="font-mono text-xs font-extrabold text-emerald-400">{complaint.incidentId}</span>
                <h2 className="text-xl font-extrabold text-white mt-0.5 font-heading">{complaint.description}</h2>
                <p className="text-xs text-slate-400 mt-1 font-mono">📍 {complaint.address}</p>
              </div>
              <StatusBadge value={complaint.status} type="status" />
            </div>

            <div>
              <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block mb-2">Reported Photo Evidence</span>
              <div className="w-full h-64 rounded-xl overflow-hidden bg-[#030712] border border-slate-800">
                <img src={complaint.imageUrl || '/uploads/placeholder.jpg'} alt="Incident Waste" className="w-full h-full object-cover" />
              </div>
            </div>

            {/* Explainable AI Factors */}
            <div className="p-4 rounded-xl bg-[#030712]/90 border border-slate-800 space-y-2">
              <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider block">
                💡 Explainable Priority Scoring Breakdown:
              </span>
              <ul className="space-y-1.5 text-xs text-slate-300">
                {complaint.priorityReasons?.map((reason, i) => (
                  <li key={i} className="flex items-start gap-2">
                    <span className="text-emerald-400 font-bold">✓</span>
                    <span>{reason}</span>
                  </li>
                )) || <li>Standard complaint priority score</li>}
              </ul>
            </div>
          </div>

          {/* Right Column: AI Metrics & Dispatch Action */}
          <div className="space-y-6">
            <div className="glass-panel p-6 rounded-2xl border border-slate-800 space-y-4 shadow-xl">
              <h3 className="text-xs font-bold text-slate-400 uppercase tracking-wider font-heading">
                AI Vision Metrics
              </h3>

              <div className="space-y-3 text-xs">
                <div className="flex justify-between items-center p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Category</span>
                  <StatusBadge value={complaint.wasteCategory || complaint.wasteType || 'MIXED_WASTE'} type="category" />
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Severity</span>
                  <StatusBadge value={complaint.severity || 'CRITICAL'} type="priority" />
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Overflow Score</span>
                  <span className="font-mono font-extrabold text-emerald-400">
                    {Math.round((complaint.overflowLevel || 0.94) * 100)}%
                  </span>
                </div>

                <div className="flex justify-between items-center p-3 rounded-xl bg-[#030712]/80 border border-slate-800">
                  <span className="text-slate-400 font-semibold">Priority Score</span>
                  <span className="text-xl font-extrabold text-emerald-400 font-heading">
                    {complaint.priorityScore} / 100
                  </span>
                </div>
              </div>

              {/* Action Buttons */}
              <div className="pt-4 border-t border-slate-800 space-y-2">
                <button
                  onClick={handleDispatchVehicle}
                  className="w-full py-3 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-lg shadow-emerald-950/60 transition-all cursor-pointer"
                >
                  🚛 Dispatch Vehicle T101 Now
                </button>

                <button
                  onClick={() => navigate('/admin/routes')}
                  className="w-full py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs border border-slate-700 transition-colors cursor-pointer"
                >
                  ⚡ Re-Optimize Route with OR-Tools
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
