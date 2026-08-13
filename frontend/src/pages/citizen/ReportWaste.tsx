import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { HeaderBar } from '../../components/common/HeaderBar';
import { StatusBadge } from '../../components/common/StatusBadge';
import api from '../../services/api';
import type { Complaint } from '../../types';

type Incident = Complaint;

export default function ReportWaste() {
  const navigate = useNavigate();
  const [description, setDescription] = useState('');
  const [wasteCategory, setWasteCategory] = useState('OVERFLOWING_BIN');
  const [address, setAddress] = useState('Market Road, Ward 1');
  const [longitude, setLongitude] = useState(72.5714);
  const [latitude, setLatitude] = useState(23.0225);
  const [imageFile, setImageFile] = useState<File | null>(null);
  const [imagePreview, setImagePreview] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<Incident | null>(null);
  const [error, setError] = useState<string | null>(null);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleGetLocation = () => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        (pos) => {
          setLongitude(Number(pos.coords.longitude.toFixed(4)));
          setLatitude(Number(pos.coords.latitude.toFixed(4)));
          setAddress(`GPS Location (${pos.coords.latitude.toFixed(4)}°N, ${pos.coords.longitude.toFixed(4)}°E)`);
        },
        () => {
          setError('Could not retrieve browser GPS. Using default city location.');
        }
      );
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append('description', description || 'Waste issue reported by citizen');
      formData.append('wasteCategory', wasteCategory);
      formData.append('longitude', String(longitude));
      formData.append('latitude', String(latitude));
      formData.append('address', address);
      if (imageFile) {
        formData.append('image', imageFile);
      }

      const response = await api.post('/incidents', formData);

      setResult(response.data.data);
    } catch (err: any) {
      setError(err.response?.data?.error || err.response?.data?.message || err.message || 'Failed to submit report. Please try again.');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-4xl mx-auto">
      <HeaderBar
        title="Report Waste Incident"
        subtitle="Upload a waste photo with GPS location — AI instantly analyzes severity and assigns collection priority"
      />

      {result ? (
        /* AI Result Card */
        <div className="glass-panel p-8 rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-emerald-950/30 to-slate-900 space-y-6">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-2xl">
                🤖
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider">AI ANALYSIS RESULT</span>
                <h2 className="text-2xl font-extrabold text-white font-heading">Incident {result.incidentId} Created</h2>
              </div>
            </div>
            <StatusBadge value={result.status} type="status" />
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold">Waste Category</span>
              <div className="text-lg font-bold text-white mt-1 capitalize">{result.wasteType?.replace(/_/g, ' ')}</div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold">AI Severity & Overflow</span>
              <div className="flex items-center gap-2 mt-1">
                <StatusBadge value={result.severity || 'HIGH'} type="priority" />
                <span className="text-sm font-mono text-emerald-400 font-bold">{Math.round((result.overflowLevel || 0.88) * 100)}%</span>
              </div>
            </div>

            <div className="p-4 rounded-xl bg-slate-900/80 border border-slate-800">
              <span className="text-xs text-slate-400 font-semibold">Priority Score</span>
              <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-heading">{result.priorityScore} / 100</div>
            </div>
          </div>

          {/* Explainable Priority Reasons */}
          <div className="p-4 rounded-xl bg-slate-900/90 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              💡 Explainable AI Priority Factors:
            </span>
            <ul className="space-y-1 text-xs text-slate-300">
              {result.priorityReasons?.map((reason: string, idx: number) => (
                <li key={idx} className="flex items-center gap-2">
                  <span className="text-emerald-400">✓</span>
                  <span>{reason}</span>
                </li>
              )) || <li>Standard report priority assigned</li>}
            </ul>
          </div>

          {result.duplicateClusterId && (
            <div className="p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between">
              <span className="font-semibold">🔗 Duplicate Report Clustered</span>
              <span className="font-mono bg-amber-500/20 px-2.5 py-1 rounded border border-amber-500/40">
                Cluster {result.duplicateClusterId}
              </span>
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4 border-t border-slate-800">
            <button
              onClick={() => setResult(null)}
              className="px-5 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-colors"
            >
              Report Another Issue
            </button>
            <button
              onClick={() => navigate('/citizen/dashboard')}
              className="px-6 py-2.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 text-white text-xs font-bold shadow-md shadow-emerald-950 transition-all"
            >
              Go to Dashboard →
            </button>
          </div>
        </div>
      ) : (
        /* Report Form */
        <form onSubmit={handleSubmit} className="glass-panel p-8 rounded-2xl border border-slate-800 space-y-6">
          {error && (
            <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Image Upload Box */}
            <div>
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Upload Waste Photo
              </label>
              <div className="border-2 border-dashed border-slate-700 hover:border-emerald-500/50 rounded-2xl p-4 text-center bg-slate-900/60 transition-colors relative min-h-[220px] flex flex-col items-center justify-center">
                {imagePreview ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="absolute top-2 right-2 bg-slate-900/80 text-white w-7 h-7 rounded-full text-xs font-bold flex items-center justify-center border border-slate-700"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div>
                    <span className="text-4xl block mb-2">📷</span>
                    <span className="text-xs font-bold text-white block mb-1">Click to Upload or Drag Photo</span>
                    <span className="text-[11px] text-slate-400">JPG, PNG up to 10MB</span>
                    <input
                      type="file"
                      accept="image/*"
                      onChange={handleImageChange}
                      className="absolute inset-0 opacity-0 cursor-pointer"
                    />
                  </div>
                )}
              </div>
            </div>

            {/* Form Fields */}
            <div className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Waste Category
                </label>
                <select
                  value={wasteCategory}
                  onChange={(e) => setWasteCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                >
                  <option value="OVERFLOWING_BIN">Overflowing Bin</option>
                  <option value="ROADSIDE_DUMPING">Roadside Dumping</option>
                  <option value="WASTE_BURNING">Waste Burning</option>
                  <option value="PLASTIC_WASTE">Plastic Waste</option>
                  <option value="MIXED_WASTE">Mixed Waste</option>
                  <option value="CONSTRUCTION_WASTE">Construction Waste</option>
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Description
                </label>
                <textarea
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Describe the waste issue, bin overflow, or blockage..."
                  rows={3}
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500"
                />
              </div>

              <div>
                <div className="flex items-center justify-between mb-1.5">
                  <label className="text-xs font-semibold text-slate-300 uppercase tracking-wider">
                    Location & GPS
                  </label>
                  <button
                    type="button"
                    onClick={handleGetLocation}
                    className="text-[11px] font-bold text-emerald-400 hover:underline flex items-center gap-1"
                  >
                    <span>📍 Auto-Detect GPS</span>
                  </button>
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address or Landmark"
                  className="w-full px-4 py-3 rounded-xl bg-slate-900/80 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500"
                />
                <div className="flex gap-2 mt-2 text-[11px] font-mono text-slate-400">
                  <span>Lng: {longitude}</span>
                  <span>•</span>
                  <span>Lat: {latitude}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="px-8 py-3.5 rounded-xl bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 text-white font-bold text-sm shadow-lg shadow-emerald-950/60 transition-all transform hover:-translate-y-0.5 disabled:opacity-50 flex items-center gap-2"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  <span>Analyzing with AI...</span>
                </>
              ) : (
                <>
                  <span>🚀 Submit & Analyze Report</span>
                  <span>→</span>
                </>
              )}
            </button>
          </div>
        </form>
      )}
    </div>
  );
}
