import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';

export default function MyReports() {
  const [reports, setReports] = useState<Complaint[]>([]);
  const [loading, setLoading] = useState(true);
  const [filterStatus, setFilterStatus] = useState<string>('ALL');

  useEffect(() => {
    fetchMyReports();
  }, []);

  const fetchMyReports = async () => {
    setLoading(true);
    try {
      const response = await api.get('/incidents');
      const list = response.data?.data?.content || response.data?.data || [];
      setReports(list);
    } catch (err) {
      console.error('Failed to fetch reports', err);
      // Fallback demo reports if backend empty
      setReports([
        {
          id: '6a7d52632402e8ae60f725e4',
          incidentId: 'INC-7621',
          userId: 'citizen@nirvana.demo',
          description: 'Overflowing garbage bin at KH 5 Market Gate',
          wasteCategory: 'OVERFLOWING_BIN',
          wasteType: 'overflowing_bin',
          severity: 'HIGH',
          overflowLevel: 0.88,
          priorityScore: 61,
          priorityLevel: 'HIGH',
          priorityReasons: [
            'High AI-detected waste severity (overflowing_bin)',
            'Severe waste overflow level detected (88%)',
            'Located in high-risk predicted waste hotspot zone'
          ],
          location: { type: 'Point', coordinates: [72.639, 23.239] },
          address: 'GPS Location (23.2390°N, 72.6390°E)',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'REPORTED',
          createdAt: new Date().toISOString(),
        },
        {
          id: '6a7d52632402e8ae60f725e5',
          incidentId: 'INC-1024',
          userId: 'citizen@nirvana.demo',
          description: 'Severe roadside dumping near Sector 12 Market',
          wasteCategory: 'ROADSIDE_DUMPING',
          wasteType: 'roadside_dumping',
          severity: 'CRITICAL',
          overflowLevel: 0.92,
          priorityScore: 92,
          priorityLevel: 'CRITICAL',
          priorityReasons: [
            'Critical AI-detected waste severity',
            'Multiple duplicate citizen reports (18 reports clustered)'
          ],
          duplicateClusterId: 'CLS-482',
          location: { type: 'Point', coordinates: [72.5714, 23.0225] },
          address: 'Market Road, Ward 1',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'ASSIGNED',
          assignedVehicleId: 'T101',
          createdAt: new Date(Date.now() - 3600000).toISOString(),
        },
        {
          id: '6a7d52632402e8ae60f725e6',
          incidentId: 'INC-982',
          userId: 'citizen@nirvana.demo',
          description: 'Plastic waste pile near park entrance',
          wasteCategory: 'PLASTIC_WASTE',
          wasteType: 'plastic_waste',
          severity: 'MEDIUM',
          overflowLevel: 0.55,
          priorityScore: 48,
          priorityLevel: 'MEDIUM',
          location: { type: 'Point', coordinates: [72.5800, 23.0300] },
          address: 'Sector 12 Avenue',
          imageUrl: '/uploads/placeholder.jpg',
          status: 'CLOSED',
          createdAt: new Date(Date.now() - 86400000).toISOString(),
        }
      ]);
    } finally {
      setLoading(false);
    }
  };

  const filteredReports = filterStatus === 'ALL'
    ? reports
    : reports.filter((r) => r.status === filterStatus);

  return (
    <div className="space-y-6">
      <HeaderBar
        title="My Waste Reports"
        subtitle="Track status timeline, AI analysis results & resolution verification photos"
      />

      {/* Filter Tabs & Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 glass-panel p-4 rounded-xl border border-slate-800">
        <div className="flex flex-wrap items-center gap-2">
          {['ALL', 'REPORTED', 'ASSIGNED', 'RESOLVED', 'CLOSED'].map((st) => (
            <button
              key={st}
              onClick={() => setFilterStatus(st)}
              className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors cursor-pointer ${
                filterStatus === st
                  ? 'bg-emerald-500 text-slate-950 shadow-md shadow-emerald-950/40'
                  : 'bg-[#030712] hover:bg-slate-900 text-slate-400 border border-slate-800'
              }`}
            >
              {st}
            </button>
          ))}
        </div>

        <Link
          to="/citizen/report"
          className="px-4 py-2 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-xs shadow-md shadow-emerald-950 transition-all flex items-center gap-1.5"
        >
          <span>📸 Report Waste Issue</span>
          <span>→</span>
        </Link>
      </div>

      {/* Reports List */}
      {loading ? (
        <div className="text-center py-12 text-slate-400 font-semibold text-sm">
          Loading your waste reports...
        </div>
      ) : filteredReports.length === 0 ? (
        <div className="glass-panel rounded-2xl p-12 text-center border border-slate-800">
          <span className="text-4xl block mb-3">📝</span>
          <h3 className="text-lg font-bold text-white font-heading">No Reports Found</h3>
          <p className="text-slate-400 text-xs mt-1 mb-4">
            {filterStatus === 'ALL'
              ? 'You have not submitted any waste reports yet.'
              : `No reports match status "${filterStatus}".`}
          </p>
          <Link
            to="/citizen/report"
            className="inline-block px-5 py-2.5 rounded-xl bg-emerald-600 hover:bg-emerald-500 text-white font-bold text-xs shadow-md shadow-emerald-950/50"
          >
            Submit a Waste Report Now
          </Link>
        </div>
      ) : (
        <div className="space-y-4">
          {filteredReports.map((report) => (
            <div
              key={report.id}
              className="glass-panel p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/30 transition-all space-y-4 shadow-xl"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-4 border-b border-slate-800/80">
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-2xl bg-emerald-500/10 border border-emerald-500/20 text-2xl flex items-center justify-center text-emerald-400 font-bold shrink-0">
                    🗑️
                  </div>
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono font-extrabold text-emerald-400 text-base font-heading">
                        {report.incidentId}
                      </span>
                      <span className="text-xs text-slate-400">• {new Date(report.createdAt).toLocaleString()}</span>
                    </div>
                    <h3 className="text-sm font-bold text-white mt-1">{report.description}</h3>
                    <p className="text-xs text-slate-400 mt-0.5 font-mono">📍 {report.address}</p>
                  </div>
                </div>

                <div className="flex items-center gap-3 self-start sm:self-center">
                  <StatusBadge value={report.wasteCategory || report.wasteType || 'MIXED_WASTE'} type="category" />
                  <StatusBadge value={report.status} type="status" />
                </div>
              </div>

              {/* Details & AI Score */}
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs">
                <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800/80">
                  <span className="text-slate-400 font-semibold block mb-0.5">AI Severity</span>
                  <div className="flex items-center gap-2">
                    <StatusBadge value={report.severity || 'HIGH'} type="priority" />
                    <span className="text-slate-300 font-mono">
                      {Math.round((report.overflowLevel || 0.8) * 100)}% overflow
                    </span>
                  </div>
                </div>

                <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800/80">
                  <span className="text-slate-400 font-semibold block mb-0.5">Priority Score</span>
                  <span className="text-base font-extrabold text-emerald-400 font-heading">
                    {report.priorityScore} / 100
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-[#030712]/80 border border-slate-800/80 flex items-center justify-between">
                  <div>
                    <span className="text-slate-400 font-semibold block mb-0.5">Assigned Truck</span>
                    <span className="text-white font-mono font-bold">
                      {report.assignedVehicleId || 'Pending Dispatch'}
                    </span>
                  </div>
                  <Link
                    to={`/citizen/reports/${report.incidentId}`}
                    className="px-3.5 py-2 rounded-lg bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-400 border border-emerald-500/30 text-xs font-bold transition-all"
                  >
                    View Details →
                  </Link>
                </div>
              </div>

              {report.priorityReasons && report.priorityReasons.length > 0 && (
                <div className="p-3 rounded-xl bg-[#030712]/90 border border-slate-800 text-xs text-slate-300">
                  <span className="font-semibold text-emerald-400 block mb-1">💡 Explainable Priority Factors:</span>
                  <ul className="list-disc list-inside space-y-0.5 text-[11px] text-slate-400">
                    {report.priorityReasons.map((reason, i) => (
                      <li key={i}>{reason}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
