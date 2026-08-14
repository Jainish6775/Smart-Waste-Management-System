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
  const [isDragOver, setIsDragOver] = useState(false);

  const handleImageChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0];
      setImageFile(file);
      setImagePreview(URL.createObjectURL(file));
    }
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(true);
  };

  const handleDragLeave = () => setIsDragOver(false);

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragOver(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const file = e.dataTransfer.files[0];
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
      <div className="animate-fade-up">
        <HeaderBar
          title="Report Waste Incident"
          subtitle="Upload a waste photo with GPS location — AI instantly analyzes severity and assigns collection priority"
        />
      </div>

      {result ? (
        /* AI Result Card with Scale-In Entrance */
        <div className="animate-scale-in glass-panel p-8 rounded-2xl border border-emerald-500/40 bg-gradient-to-b from-emerald-950/30 to-[#0b0f19] space-y-6 shadow-2xl">
          <div className="flex items-center justify-between border-b border-slate-800 pb-4">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-2xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center text-2xl animate-float">
                🤖
              </div>
              <div>
                <span className="text-xs font-bold text-emerald-400 uppercase tracking-wider flex items-center gap-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-emerald-400 animate-ping"></span>
                  AI ANALYSIS COMPLETE
                </span>
                <h2 className="text-2xl font-extrabold text-white font-heading">Incident {result.incidentId} Created</h2>
              </div>
            </div>
            <StatusBadge value={result.status} type="status" />
          </div>

          {/* Uploaded image and AI Highlights */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {(imagePreview || result.imageUrl) && (
              <div className="md:col-span-1 rounded-xl overflow-hidden border border-slate-800 bg-[#030712] relative h-44">
                <img
                  src={imagePreview || result.imageUrl}
                  alt="Incident Waste"
                  className="w-full h-full object-cover"
                  onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = '/placeholder.jpg'; }}
                />
                <span className="absolute bottom-2 left-2 text-[10px] font-bold bg-black/70 text-emerald-400 px-2 py-0.5 rounded backdrop-blur-sm border border-emerald-500/30">
                  UPLOADED EVIDENCE
                </span>
              </div>
            )}

            <div className={`${(imagePreview || result.imageUrl) ? 'md:col-span-2' : 'md:col-span-3'} grid grid-cols-1 sm:grid-cols-3 gap-3`}>
              {[
                {
                  label: 'Waste Category',
                  content: <div className="text-base font-bold text-white mt-1 capitalize">{result.wasteType?.replace(/_/g, ' ') || result.wasteCategory?.replace(/_/g, ' ')}</div>,
                },
                {
                  label: 'AI Severity & Overflow',
                  content: (
                    <div className="flex items-center gap-2 mt-1">
                      <StatusBadge value={result.severity || 'HIGH'} type="priority" />
                      <span className="text-sm font-mono text-emerald-400 font-bold">{Math.round((result.overflowLevel || 0.88) * 100)}%</span>
                    </div>
                  ),
                },
                {
                  label: 'Priority Score',
                  content: <div className="text-2xl font-extrabold text-emerald-400 mt-1 font-heading animate-counter">{result.priorityScore} / 100</div>,
                },
              ].map((item, idx) => (
                <div key={item.label} className={`animate-fade-up stagger-${idx + 1} p-3.5 rounded-xl bg-[#030712]/80 border border-slate-800 hover:border-emerald-500/30 transition-colors`}>
                  <span className="text-xs text-slate-400 font-semibold">{item.label}</span>
                  {item.content}
                </div>
              ))}
            </div>
          </div>

          {/* Explainable Priority Reasons */}
          <div className="animate-fade-up stagger-4 p-4 rounded-xl bg-[#030712]/90 border border-slate-800 space-y-2">
            <span className="text-xs font-bold text-slate-300 uppercase tracking-wider block">
              💡 Explainable AI Priority Factors:
            </span>
            <ul className="space-y-1.5 text-xs text-slate-300">
              {result.priorityReasons?.map((reason: string, idx: number) => (
                <li key={idx} className={`flex items-center gap-2 animate-slide-left stagger-${idx + 3}`}>
                  <span className="text-emerald-400 font-bold">✓</span>
                  <span>{reason}</span>
                </li>
              )) || <li className="animate-slide-left stagger-3">Standard report priority assigned</li>}
            </ul>
          </div>

          {result.duplicateClusterId && (
            <div className="animate-fade-up stagger-5 p-4 rounded-xl bg-amber-500/10 border border-amber-500/30 text-amber-300 text-xs flex items-center justify-between font-bold">
              <span>🔗 Duplicate Report Clustered</span>
              <span className="font-mono bg-amber-500/20 px-2.5 py-1 rounded border border-amber-500/40">
                Cluster {result.duplicateClusterId}
              </span>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-slate-800">
            <button
              onClick={() => {
                setResult(null);
                setImageFile(null);
                setImagePreview(null);
                setDescription('');
              }}
              className="px-4 py-2.5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-300 text-xs font-semibold border border-slate-700 transition-all hover:scale-105 cursor-pointer"
            >
              + Report Another Issue
            </button>

            <div className="flex items-center gap-2">
              <button
                onClick={() => navigate(`/citizen/reports/${result.id || result.incidentId}`)}
                className="px-4 py-2.5 rounded-xl bg-emerald-500/20 hover:bg-emerald-500/30 text-emerald-300 border border-emerald-500/40 text-xs font-bold transition-all cursor-pointer"
              >
                View Incident Timeline →
              </button>
              <button
                onClick={() => navigate('/citizen/reports')}
                className="btn-emerald-glow px-5 py-2.5 rounded-xl text-white text-xs font-bold cursor-pointer"
              >
                Go to My Reports
              </button>
            </div>
          </div>
        </div>
      ) : (
        /* Report Form with Interactive Upload Zone */
        <form onSubmit={handleSubmit} className="animate-fade-up stagger-1 glass-panel p-8 rounded-2xl border border-slate-800 space-y-6 shadow-2xl">
          {error && (
            <div className="animate-scale-in p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 text-rose-400 text-xs font-semibold flex items-center gap-2">
              <span>⚠️</span>
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {/* Interactive Image Upload Zone with Drag Glow */}
            <div className="animate-slide-left stagger-2">
              <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-2">
                Upload Waste Photo
              </label>
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`border-2 border-dashed rounded-2xl p-4 text-center bg-[#030712]/60 transition-all duration-300 relative min-h-[220px] flex flex-col items-center justify-center ${
                  isDragOver
                    ? 'border-emerald-400 bg-emerald-500/10 scale-[1.02] shadow-lg shadow-emerald-950/40'
                    : 'border-slate-700 hover:border-emerald-500/50'
                }`}
              >
                {imagePreview ? (
                  <div className="relative w-full h-48 rounded-xl overflow-hidden border border-slate-700 animate-scale-in">
                    <img src={imagePreview} alt="Preview" className="w-full h-full object-cover" />
                    <button
                      type="button"
                      onClick={() => { setImageFile(null); setImagePreview(null); }}
                      className="absolute top-2 right-2 bg-slate-900/90 text-white w-8 h-8 rounded-full text-xs font-bold flex items-center justify-center border border-slate-700 cursor-pointer hover:bg-rose-500/80 hover:border-rose-500 transition-colors hover:scale-110"
                    >
                      ✕
                    </button>
                  </div>
                ) : (
                  <div className="space-y-2">
                    <span className={`text-5xl block transition-transform duration-300 ${isDragOver ? 'scale-125 animate-float' : ''}`}>📷</span>
                    <span className="text-xs font-bold text-white block">
                      {isDragOver ? 'Drop Photo Here!' : 'Click to Upload or Drag Photo'}
                    </span>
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

            {/* Form Fields with Staggered Entrances */}
            <div className="space-y-4 animate-slide-right stagger-3">
              <div>
                <label className="block text-xs font-semibold text-slate-300 uppercase tracking-wider mb-1.5">
                  Waste Category
                </label>
                <select
                  value={wasteCategory}
                  onChange={(e) => setWasteCategory(e.target.value)}
                  className="w-full px-4 py-3 rounded-xl bg-[#030712]/90 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500 font-medium transition-colors hover:border-slate-700"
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
                  className="w-full px-4 py-3 rounded-xl bg-[#030712]/90 border border-slate-800 text-white placeholder-slate-500 text-sm focus:outline-none focus:border-emerald-500 font-medium transition-colors hover:border-slate-700"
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
                    className="text-[11px] font-bold text-emerald-400 hover:text-emerald-300 flex items-center gap-1 cursor-pointer hover:underline transition-colors"
                  >
                    <span className="animate-radar w-3 h-3 rounded-full bg-emerald-400/30 inline-block"></span>
                    📍 Auto-Detect GPS
                  </button>
                </div>
                <input
                  type="text"
                  value={address}
                  onChange={(e) => setAddress(e.target.value)}
                  placeholder="Address or Landmark"
                  className="w-full px-4 py-3 rounded-xl bg-[#030712]/90 border border-slate-800 text-white text-sm focus:outline-none focus:border-emerald-500 font-medium transition-colors hover:border-slate-700"
                />
                <div className="flex gap-3 mt-2 text-[11px] font-mono text-slate-400">
                  <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Lng: {longitude}</span>
                  <span className="bg-slate-900 px-2 py-0.5 rounded border border-slate-800">Lat: {latitude}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="pt-4 border-t border-slate-800 flex justify-end">
            <button
              type="submit"
              disabled={loading}
              className="btn-emerald-glow px-8 py-3.5 rounded-xl text-white font-bold text-sm disabled:opacity-50 flex items-center gap-2 cursor-pointer"
            >
              {loading ? (
                <>
                  <span className="w-4 h-4 rounded-full border-2 border-white border-t-transparent animate-spin"></span>
                  <span>Analyzing with AI<span className="animate-cursor">|</span></span>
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
