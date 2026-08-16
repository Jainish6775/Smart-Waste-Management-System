import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { KPICard } from '../../components/common/KPICard';
import {
  ResponsiveContainer,
  AreaChart,
  Area,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
} from 'recharts';

// --- Sample Datasets for Interactive Charts ---
const TIME_SERIES = {
  live: [
    { time: '18:00', reported: 4.2, cleared: 4.0, efficiency: 95 },
    { time: '19:00', reported: 3.8, cleared: 3.9, efficiency: 97 },
    { time: '20:00', reported: 5.1, cleared: 4.8, efficiency: 94 },
    { time: '21:00', reported: 6.4, cleared: 6.0, efficiency: 93 },
    { time: '22:00', reported: 4.0, cleared: 4.5, efficiency: 98 },
    { time: '23:00', reported: 2.1, cleared: 2.5, efficiency: 99 },
    { time: '00:00', reported: 1.5, cleared: 1.8, efficiency: 100 },
  ],
  peak: [
    { time: '06:00', reported: 3.2, cleared: 2.8, efficiency: 87 },
    { time: '09:00', reported: 8.9, cleared: 7.2, efficiency: 81 },
    { time: '12:00', reported: 12.4, cleared: 11.5, efficiency: 92 },
    { time: '15:00', reported: 9.6, cleared: 9.8, efficiency: 98 },
    { time: '18:00', reported: 11.2, cleared: 10.9, efficiency: 97 },
    { time: '21:00', reported: 6.5, cleared: 7.1, efficiency: 99 },
  ],
  weekly: [
    { time: 'Mon', reported: 42.5, cleared: 39.8, efficiency: 93 },
    { time: 'Tue', reported: 48.0, cleared: 46.2, efficiency: 96 },
    { time: 'Wed', reported: 52.1, cleared: 50.4, efficiency: 96 },
    { time: 'Thu', reported: 45.3, cleared: 44.9, efficiency: 98 },
    { time: 'Fri', reported: 58.7, cleared: 55.1, efficiency: 94 },
    { time: 'Sat', reported: 64.2, cleared: 61.8, efficiency: 96 },
    { time: 'Sun', reported: 56.0, cleared: 55.2, efficiency: 98 },
  ],
};

// --- Interactive AI Vision Cases ---
interface DemoAiCase {
  id: string;
  title: string;
  category: string;
  icon: string;
  confidence: number;
  baseSeverityScore: number;
  defaultOverflow: number;
  wasteTypeLabel: string;
  hazardColor: string;
  recommendedVehicle: string;
  yoloBoundingBox: { top: string; left: string; width: string; height: string; label: string };
  description: string;
}

const AI_DEMO_CASES: DemoAiCase[] = [
  {
    id: 'burning',
    title: 'Illegal Waste Burning',
    category: 'WASTE_BURNING',
    icon: '🔥',
    confidence: 98.4,
    baseSeverityScore: 95,
    defaultOverflow: 90,
    wasteTypeLabel: 'Toxic Waste Combustion & Smoke',
    hazardColor: 'text-rose-400 bg-rose-500/10 border-rose-500/30',
    recommendedVehicle: 'Heavy Compactor + Fire Safety Kit (T101)',
    yoloBoundingBox: { top: '22%', left: '20%', width: '56%', height: '54%', label: 'waste_burning: 98.4%' },
    description: 'Active smoke plume and plastic combustion detected. Urgent environmental & respiratory hazard.',
  },
  {
    id: 'overflow',
    title: 'Overflowing Public Bin',
    category: 'OVERFLOWING_BIN',
    icon: '🗑️',
    confidence: 96.7,
    baseSeverityScore: 82,
    defaultOverflow: 88,
    wasteTypeLabel: 'Municipal Bin Spill & Litter Heap',
    hazardColor: 'text-emerald-400 bg-emerald-500/10 border-emerald-500/30',
    recommendedVehicle: 'Standard Compactor Truck 5T (T102)',
    yoloBoundingBox: { top: '15%', left: '28%', width: '45%', height: '65%', label: 'overflowing_bin: 96.7%' },
    description: 'Bin capacity exceeded by 88%. Spillage extending onto pedestrian walkway and street gutter.',
  },
  {
    id: 'roadside',
    title: 'Roadside Illegal Dump',
    category: 'ROADSIDE_DUMPING',
    icon: '⚠️',
    confidence: 94.2,
    baseSeverityScore: 78,
    defaultOverflow: 72,
    wasteTypeLabel: 'Mixed Municipal & Commercial Waste',
    hazardColor: 'text-amber-400 bg-amber-500/10 border-amber-500/30',
    recommendedVehicle: 'Open Tipper Truck (T104)',
    yoloBoundingBox: { top: '30%', left: '15%', width: '68%', height: '48%', label: 'roadside_dump: 94.2%' },
    description: 'Accumulation of mixed household sacks, cardboard, and organic waste obstructing road shoulder.',
  },
  {
    id: 'plastic',
    title: 'Plastic Bottle Accumulation',
    category: 'PLASTIC_WASTE',
    icon: '📦',
    confidence: 93.8,
    baseSeverityScore: 65,
    defaultOverflow: 60,
    wasteTypeLabel: 'Recyclable Polymers (PET / HDPE)',
    hazardColor: 'text-sky-400 bg-sky-500/10 border-sky-500/30',
    recommendedVehicle: 'Dry Waste Recycler Van (T105)',
    yoloBoundingBox: { top: '25%', left: '22%', width: '52%', height: '58%', label: 'plastic_waste: 93.8%' },
    description: 'High concentration of recyclable plastic packaging near stormwater drain inlet.',
  },
];

// --- 8-Step Autonomous Pipeline Stages ---
const PIPELINE_STEPS = [
  {
    step: 1,
    id: 'report',
    title: 'Citizen Geo-Report',
    badge: 'Mobile / PWA',
    icon: '📱',
    desc: 'Citizen captures photo with automatic GPS geo-tagging, offline sync, and timestamp verification.',
    tech: 'React 19 + HTML5 Geolocation API',
    metric: '< 1.2 sec capture',
    output: '{ lat: 23.0525, lng: 72.6014, accuracy: 4.8m }',
  },
  {
    step: 2,
    id: 'detect',
    title: 'AI Computer Vision',
    badge: 'YOLOv8 + ResNet',
    icon: '🤖',
    desc: 'Deep learning pipeline detects waste bounding boxes, estimates overflow %, and classifies hazards.',
    tech: 'Ultralytics YOLOv8 PyTorch Service',
    metric: '96.4% Accuracy • 84ms',
    output: '{ category: "OVERFLOWING_BIN", overflow: 0.88, conf: 0.967 }',
  },
  {
    step: 3,
    id: 'cluster',
    title: 'Spatial Deduplication',
    badge: 'DBSCAN + 2dsphere',
    icon: '🔗',
    desc: 'Clusters redundant complaints within 50m radius to eliminate duplicate vehicle dispatches.',
    tech: 'MongoDB 2dsphere Geo-Index + Scikit-Learn',
    metric: '38% duplicate reduction',
    output: '{ clusterId: "CL-702", mergedReports: 4, anchorLat: 23.052 }',
  },
  {
    step: 4,
    id: 'prioritize',
    title: 'Explainable Priority Score',
    badge: 'Multi-Factor Engine',
    icon: '📊',
    desc: 'Computes transparent priority score (0–100) using severity, volume, hotspot risk, and SLA wait time.',
    tech: 'Deterministic Multi-Weight Formula',
    metric: '100% Explainable Score',
    output: '{ priorityScore: 94, level: "CRITICAL", rank: 1 }',
  },
  {
    step: 5,
    id: 'predict',
    title: 'XGBoost Hotspot Forecast',
    badge: 'ML 12h–24h Forecast',
    icon: '🔥',
    desc: 'Predicts high-accumulation risk zones 12h ahead using temporal cycles and historical density.',
    tech: 'XGBoost Regressor + Feature Engineering',
    metric: '89.2% Prediction Precision',
    output: '{ ward: "Ward 7", riskProbability: 0.91, peakTime: "14:00" }',
  },
  {
    step: 6,
    id: 'optimize',
    title: 'OR-Tools Route Solver',
    badge: 'Google OR-Tools VRP',
    icon: '🛤️',
    desc: 'Solves Capacitated Vehicle Routing Problem (CVRP) with real-time dynamic re-routing upon critical alerts.',
    tech: 'Google OR-Tools VRP Engine (Python)',
    metric: '+22.4% Fuel Savings',
    output: '{ routeId: "R-1001", stops: 6, distanceKm: 7.2, timeMin: 32 }',
  },
  {
    step: 7,
    id: 'collect',
    title: 'Driver Real-Time Dispatch',
    badge: 'Field Ops Portal',
    icon: '🚛',
    desc: 'Turn-by-turn stop sequence pushed to driver portal with live truck load capacity monitoring.',
    tech: 'Driver Live GPS Tracker + Leaflet Routing',
    metric: 'Real-time Telemetry Sync',
    output: '{ vehicleId: "T101", loadKg: 2400, capacityMax: 5000 }',
  },
  {
    step: 8,
    id: 'verify',
    title: 'Evidence-Based Verification',
    badge: 'Before / After AI',
    icon: '✅',
    desc: 'Driver uploads post-cleaning photo; AI validates cleared ground before officially closing ticket.',
    tech: 'Siamese Vision Differential Validator',
    metric: 'Zero Fake Closures',
    output: '{ clearanceVerified: true, similarityScore: 0.96 }',
  },
];

// --- Ward Live Health Metrics ---
const WARD_HEALTH_DATA = [
  {
    id: 'ward-1',
    name: 'Ward 1: Central Market Square',
    cleanlinessScore: 92,
    activeComplaints: 3,
    activeTrucks: 4,
    hotspotRisk: 'Low',
    riskColor: 'text-emerald-400 border-emerald-500/30 bg-emerald-500/10',
  },
  {
    id: 'ward-3',
    name: 'Ward 3: Railway Station Junction',
    cleanlinessScore: 78,
    activeComplaints: 7,
    activeTrucks: 5,
    hotspotRisk: 'Moderate',
    riskColor: 'text-amber-400 border-amber-500/30 bg-amber-500/10',
  },
  {
    id: 'ward-7',
    name: 'Ward 7: Industrial & Transit Corridor',
    cleanlinessScore: 64,
    activeComplaints: 12,
    activeTrucks: 6,
    hotspotRisk: 'Critical (XGBoost Alert)',
    riskColor: 'text-rose-400 border-rose-500/30 bg-rose-500/10',
  },
  {
    id: 'ward-12',
    name: 'Ward 12: Sector Park & Residential',
    cleanlinessScore: 96,
    activeComplaints: 1,
    activeTrucks: 3,
    hotspotRisk: 'Optimal',
    riskColor: 'text-teal-400 border-teal-500/30 bg-teal-500/10',
  },
];

export default function LandingPage() {
  // Chart Timeframe State
  const [chartMode, setChartMode] = useState<'live' | 'peak' | 'weekly'>('live');

  // AI Vision Simulator State
  const [selectedCaseId, setSelectedCaseId] = useState<string>('burning');
  const [overflowSlider, setOverflowSlider] = useState<number>(90);
  const [delayHours, setDelayHours] = useState<number>(2);

  // Active Pipeline Step
  const [activeStepIndex, setActiveStepIndex] = useState<number>(0);

  // Active Ward Inspector
  const [selectedWardId, setSelectedWardId] = useState<string>('ward-7');

  // Interactive ROI Calculator State
  const [population, setPopulation] = useState<number>(120000);
  const [dailyWasteTons, setDailyWasteTons] = useState<number>(45);

  // Current AI Case
  const currentCase = useMemo(() => {
    return AI_DEMO_CASES.find((c) => c.id === selectedCaseId) || AI_DEMO_CASES[0];
  }, [selectedCaseId]);

  // Priority Score Formula Calculation
  // Priority = (Severity * 0.35) + (Overflow% * 0.25) + (HotspotRisk * 0.20) + (Delay * 0.20)
  const computedPriority = useMemo(() => {
    const severityPart = currentCase.baseSeverityScore * 0.35;
    const overflowPart = overflowSlider * 0.25;
    const hotspotPart = 85 * 0.20; // baseline hotspot risk
    const delayPart = Math.min(100, delayHours * 20) * 0.20;
    return Math.min(100, Math.round(severityPart + overflowPart + hotspotPart + delayPart));
  }, [currentCase, overflowSlider, delayHours]);

  // ROI Calculator Calculations
  const calculatedSavings = useMemo(() => {
    const annualWaste = dailyWasteTons * 365;
    const fuelSavedLiters = Math.round(dailyWasteTons * 42.5 * 30); // Monthly saved
    const co2Tons = Number(((fuelSavedLiters * 2.68) / 1000).toFixed(1));
    const costSavedInLacs = Number(((fuelSavedLiters * 95) / 100000).toFixed(1));
    const responseSpeedReduction = 68; // 68% faster
    return {
      annualWaste,
      fuelSavedLiters,
      co2Tons,
      costSavedInLacs,
      responseSpeedReduction,
    };
  }, [dailyWasteTons, population]);

  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-emerald-500 selection:text-white space-y-16 pb-20">
      {/* ============================================================
          HERO SECTION with Live Telemetry Pulse & Quick Actions
          ============================================================ */}
      <header className="relative overflow-hidden pt-12 pb-20 border-b border-slate-800/80 bg-gradient-to-b from-[#0b0f19] via-[#030712] to-[#030712]">
        {/* Glowing Background Gradients */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[700px] h-[400px] bg-emerald-500/15 blur-[140px] rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 right-10 w-[350px] h-[250px] bg-cyan-500/10 blur-[100px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* Top Live Badge */}
          <div className="inline-flex items-center gap-2.5 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase tracking-wider mb-6 animate-fade-in shadow-lg shadow-emerald-950/40">
            <span className="relative flex h-2.5 w-2.5">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
            </span>
            <span>Enterprise Smart Waste Platform • NIRVANA Autonomous Engine</span>
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl mx-auto font-heading animate-fade-up">
            Predict Waste Before It <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Becomes a Problem
            </span>
          </h1>

          <p className="mt-6 text-base sm:text-xl text-slate-300 max-w-3xl mx-auto font-normal leading-relaxed animate-fade-up stagger-1">
            Real-time computer vision reporting, spatial DBSCAN deduplication, XGBoost 12h accumulation forecasting & Google OR-Tools VRP route optimization for smart cities.
          </p>

          {/* Primary Action Buttons */}
          <div className="mt-8 flex flex-wrap items-center justify-center gap-4 animate-fade-up stagger-2">
            <Link
              to="/register"
              className="px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 shadow-xl shadow-emerald-950/60 transition-all transform hover:-translate-y-1 flex items-center gap-2"
            >
              <span>📸 Report Waste Issue</span>
              <span>→</span>
            </Link>

            <a
              href="#ai-sandbox"
              className="px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-slate-200 glass-panel hover:bg-slate-800/80 transition-all border border-slate-700 hover:border-emerald-500/40 flex items-center gap-2"
            >
              <span>🤖 Test AI Vision Sandbox</span>
            </a>

            <a
              href="#live-dashboard"
              className="px-7 py-3.5 rounded-xl text-sm sm:text-base font-bold text-slate-200 glass-panel hover:bg-slate-800/80 transition-all border border-slate-700 hover:border-teal-500/40 flex items-center gap-2"
            >
              <span>📊 Live City Flux</span>
            </a>
          </div>

          {/* Multi-Role Access Navigation Bar */}
          <div className="mt-10 pt-6 border-t border-slate-800/80 max-w-4xl mx-auto flex flex-col sm:flex-row items-center justify-between gap-4 p-4 rounded-2xl bg-[#0b0f19]/70 border border-slate-800 shadow-xl">
            <div className="text-left">
              <span className="text-xs font-bold text-white flex items-center gap-1.5 font-heading">
                <span className="text-base">🔐</span> Dedicated Stakeholder Portals
              </span>
              <p className="text-[11px] text-slate-400">Sign in to access your role-specific municipal command tools</p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-emerald-600/30 text-emerald-400 border border-emerald-500/40 text-xs font-bold transition-all hover:scale-105"
              >
                👤 Citizen Portal
              </Link>
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-teal-600/30 text-teal-400 border border-teal-500/40 text-xs font-bold transition-all hover:scale-105"
              >
                ⚡ Admin Command
              </Link>
              <Link
                to="/login"
                className="px-3.5 py-1.5 rounded-xl bg-slate-900 hover:bg-sky-600/30 text-sky-400 border border-sky-500/40 text-xs font-bold transition-all hover:scale-105"
              >
                🚛 Driver Dispatch
              </Link>
            </div>
          </div>
        </div>
      </header>

      {/* ============================================================
          SECTION 1: TOP CITY STATUS KPI RIBBON
          ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-16 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard title="Reports Processed" value="12,847" change="+12.4%" isPositive icon="📋" subtitle="Total citizen reports" accentColor="emerald" />
          <KPICard title="Critical Incidents" value="4" isPositive={false} icon="🚨" subtitle="Awaiting pickup" accentColor="rose" />
          <KPICard title="Active GPS Trucks" value="18" icon="🚛" subtitle="Connected to solver" accentColor="sky" />
          <KPICard title="Predicted Hotspots" value="7" icon="🔥" subtitle="12h ML forecast" accentColor="amber" />
          <KPICard title="Resolution Rate" value="94.8%" change="+3.1%" isPositive icon="✅" subtitle="Photo-verified clean" accentColor="purple" />
        </div>
      </section>

      {/* ============================================================
          SECTION 2: INTERACTIVE LIVE MUNICIPAL FLUX & WARD RADAR
          ============================================================ */}
      <section id="live-dashboard" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/30">
            Live Stream Analytics
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 font-heading">
            Live Smart City Waste Inflow & Fleet Dynamics
          </h2>
          <p className="text-slate-400 mt-2 text-sm">
            Interactive chart comparing real-time waste accumulation across wards against active collection velocity.
          </p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Main Flux Area Chart */}
          <div className="lg:col-span-2 glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between">
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-6">
              <div>
                <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-emerald-400 animate-pulse"></span>
                  City Waste Generation vs. Collection Velocity
                </h3>
                <p className="text-slate-400 text-xs mt-0.5">Tonnage inflow vs. smart collection clearance rates</p>
              </div>

              {/* Interactive Mode Pills */}
              <div className="flex items-center gap-1 bg-[#030712] p-1 rounded-xl border border-slate-800 self-start sm:self-auto">
                {[
                  { id: 'live', label: 'Live Stream' },
                  { id: 'peak', label: 'Peak 24h' },
                  { id: 'weekly', label: '7-Day View' },
                ].map((tab) => (
                  <button
                    key={tab.id}
                    onClick={() => setChartMode(tab.id as any)}
                    className={`px-3 py-1 text-xs font-bold rounded-lg transition-all ${
                      chartMode === tab.id
                        ? 'bg-emerald-500 text-black shadow-lg shadow-emerald-500/20 font-extrabold'
                        : 'text-slate-400 hover:text-white hover:bg-slate-800/50'
                    }`}
                  >
                    {tab.label}
                  </button>
                ))}
              </div>
            </div>

            <div className="h-[280px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={TIME_SERIES[chartMode]} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="landingInflowGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#10b981" stopOpacity={0.4} />
                      <stop offset="95%" stopColor="#10b981" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="landingClearGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                      <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" vertical={false} />
                  <XAxis dataKey="time" stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#334155' }} />
                  <YAxis stroke="#64748b" fontSize={11} tickLine={false} axisLine={{ stroke: '#334155' }} tickFormatter={(v) => `${v}T`} />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: '#0b0f19',
                      borderColor: '#334155',
                      borderRadius: '12px',
                      color: '#fff',
                      fontSize: '12px',
                    }}
                  />
                  <Area type="monotone" dataKey="reported" name="Reported Waste (Tons)" stroke="#10b981" strokeWidth={2.5} fillOpacity={1} fill="url(#landingInflowGrad)" />
                  <Area type="monotone" dataKey="cleared" name="Fleet Cleared (Tons)" stroke="#06b6d4" strokeWidth={2.5} fillOpacity={1} fill="url(#landingClearGrad)" />
                </AreaChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-col sm:flex-row items-center justify-between pt-4 mt-2 border-t border-slate-800/80 text-xs text-slate-400 gap-2 font-mono">
              <div className="flex items-center gap-4">
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-emerald-400"></span> Waste Influx</span>
                <span className="flex items-center gap-1.5"><span className="w-2.5 h-2.5 rounded-full bg-cyan-400"></span> Fleet Clearance</span>
              </div>
              <span className="text-emerald-400 font-bold">⚡ Autonomous Clearance Index: 97.2%</span>
            </div>
          </div>

          {/* Interactive Ward Cleanliness Radar */}
          <div className="glass-panel rounded-2xl p-6 border border-slate-800/80 shadow-2xl flex flex-col justify-between space-y-4">
            <div>
              <div className="flex items-center justify-between">
                <h3 className="text-base font-bold text-white font-heading flex items-center gap-2">
                  <span className="w-2.5 h-2.5 rounded-full bg-amber-400 animate-pulse"></span>
                  Ward Health Matrix
                </h3>
                <span className="text-[10px] font-mono text-slate-400">Click to Inspect</span>
              </div>
              <p className="text-slate-400 text-xs mt-0.5">Live risk assessment and active truck count by ward</p>
            </div>

            <div className="space-y-2.5">
              {WARD_HEALTH_DATA.map((w) => (
                <div
                  key={w.id}
                  onClick={() => setSelectedWardId(w.id)}
                  className={`p-3 rounded-xl border transition-all cursor-pointer ${
                    selectedWardId === w.id
                      ? 'bg-emerald-950/30 border-emerald-500/60 shadow-lg'
                      : 'bg-[#030712]/70 border-slate-800/80 hover:border-slate-700'
                  }`}
                >
                  <div className="flex items-center justify-between text-xs font-bold mb-1">
                    <span className="text-white truncate max-w-[170px]">{w.name}</span>
                    <span className={`text-[10px] px-2 py-0.5 rounded border ${w.riskColor}`}>{w.hotspotRisk}</span>
                  </div>
                  <div className="flex items-center justify-between text-[11px] text-slate-400 font-mono">
                    <span>Cleanliness: <strong className="text-emerald-400">{w.cleanlinessScore}%</strong></span>
                    <span>🚛 {w.activeTrucks} Trucks</span>
                    <span>🚨 {w.activeComplaints} Active</span>
                  </div>
                </div>
              ))}
            </div>

            <Link
              to="/admin/map"
              className="w-full py-2 px-3 rounded-xl bg-slate-900 hover:bg-emerald-600/30 text-emerald-400 text-center text-xs font-bold border border-emerald-500/30 transition-all block"
            >
              Open Full GIS Command Map →
            </Link>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 3: INTERACTIVE AI VISION & PRIORITY SIMULATOR PLAYGROUND
          ============================================================ */}
      <section id="ai-sandbox" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10 scroll-mt-20">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            Interactive AI Sandbox
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 font-heading">
            Live AI Vision & Explainable Priority Engine
          </h2>
          <p className="text-slate-400 mt-2 text-sm">
            Select a demo waste scenario or adjust sliders to see the multi-factor scoring formula compute in real-time.
          </p>
        </div>

        {/* Interactive Sandbox Card */}
        <div className="glass-panel rounded-2xl border border-slate-800/90 shadow-2xl p-6 sm:p-8 bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-emerald-950/20">
          {/* Case Selector Tabs */}
          <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 mb-8">
            {AI_DEMO_CASES.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  setSelectedCaseId(item.id);
                  setOverflowSlider(item.defaultOverflow);
                }}
                className={`p-3.5 rounded-xl border text-left transition-all ${
                  selectedCaseId === item.id
                    ? 'bg-emerald-500/20 border-emerald-500 text-white shadow-xl shadow-emerald-950/50 scale-[1.02]'
                    : 'bg-[#030712] border-slate-800 text-slate-400 hover:text-slate-200 hover:border-slate-700'
                }`}
              >
                <div className="text-2xl mb-1.5">{item.icon}</div>
                <div className="text-xs font-bold text-white font-heading">{item.title}</div>
                <div className="text-[10px] font-mono text-emerald-400 mt-0.5">Conf: {item.confidence}%</div>
              </button>
            ))}
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Simulated AI Vision Viewport with Bounding Box Overlay */}
            <div className="lg:col-span-6 relative aspect-video bg-[#030712] rounded-2xl border border-slate-800 overflow-hidden flex items-center justify-center p-4">
              {/* Simulated Camera Feed Background Pattern */}
              <div className="absolute inset-0 opacity-20 bg-[radial-gradient(#10b981_1px,transparent_1px)] [background-size:16px_16px]"></div>

              {/* Central Demo Icon / Graphic */}
              <div className="text-center z-10">
                <div className="text-7xl animate-float">{currentCase.icon}</div>
                <div className="mt-3 text-xs font-mono text-slate-400">{currentCase.wasteTypeLabel}</div>
              </div>

              {/* YOLO Bounding Box Overlay */}
              <div
                className="absolute border-2 border-dashed border-emerald-400 bg-emerald-500/10 rounded-lg pointer-events-none transition-all duration-500"
                style={{
                  top: currentCase.yoloBoundingBox.top,
                  left: currentCase.yoloBoundingBox.left,
                  width: currentCase.yoloBoundingBox.width,
                  height: currentCase.yoloBoundingBox.height,
                }}
              >
                <span className="absolute -top-5 left-0 bg-emerald-500 text-black text-[10px] font-extrabold font-mono px-2 py-0.5 rounded shadow">
                  {currentCase.yoloBoundingBox.label}
                </span>
              </div>

              {/* Live Overlay HUD Info */}
              <div className="absolute bottom-3 left-3 right-3 flex items-center justify-between text-[10px] font-mono bg-[#0b0f19]/90 backdrop-blur-md px-3 py-1.5 rounded-lg border border-slate-800">
                <span className="text-slate-300">ResNet-50 Feature Extractor</span>
                <span className="text-emerald-400 font-bold">Latency: 84ms • Local Inference</span>
              </div>
            </div>

            {/* Live Interactive Sliders & Formula Breakdown */}
            <div className="lg:col-span-6 space-y-5">
              <div className="flex items-center justify-between border-b border-slate-800 pb-3">
                <div>
                  <h3 className="text-lg font-bold text-white font-heading">{currentCase.title}</h3>
                  <p className="text-slate-400 text-xs">{currentCase.description}</p>
                </div>
                <span className={`text-xs font-bold font-mono px-2.5 py-1 rounded border ${currentCase.hazardColor}`}>
                  {currentCase.category}
                </span>
              </div>

              {/* Slider 1: Overflow Level */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Simulated Overflow / Spill Level:</span>
                  <span className="text-emerald-400 font-extrabold">{overflowSlider}%</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="100"
                  value={overflowSlider}
                  onChange={(e) => setOverflowSlider(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              {/* Slider 2: Unresolved Delay (Hours) */}
              <div className="space-y-1.5">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Pending Resolution Delay:</span>
                  <span className="text-amber-400 font-extrabold">{delayHours} Hours</span>
                </div>
                <input
                  type="range"
                  min="0"
                  max="12"
                  value={delayHours}
                  onChange={(e) => setDelayHours(Number(e.target.value))}
                  className="w-full accent-amber-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              {/* Calculated Priority Score Banner */}
              <div className="p-4 rounded-xl bg-[#030712] border border-slate-800 flex items-center justify-between">
                <div>
                  <span className="text-[10px] text-slate-400 uppercase font-mono tracking-wider block">Calculated Priority Score</span>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-3xl font-extrabold font-heading text-emerald-400">
                      {computedPriority} <span className="text-sm font-normal text-slate-400">/ 100</span>
                    </span>
                    <span
                      className={`text-xs font-extrabold px-2.5 py-0.5 rounded font-mono ${
                        computedPriority >= 90
                          ? 'bg-rose-500/20 text-rose-400 border border-rose-500/40'
                          : computedPriority >= 70
                          ? 'bg-amber-500/20 text-amber-400 border border-amber-500/40'
                          : 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                      }`}
                    >
                      {computedPriority >= 90 ? 'CRITICAL DISPATCH' : computedPriority >= 70 ? 'HIGH PRIORITY' : 'ROUTINE PICKUP'}
                    </span>
                  </div>
                </div>

                <div className="text-right text-[11px] font-mono text-slate-400 hidden sm:block">
                  <div>Recommended Fleet:</div>
                  <div className="text-white font-bold">{currentCase.recommendedVehicle}</div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 4: 8-STEP AUTONOMOUS PIPELINE INTERACTIVE STEPPER
          ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center max-w-3xl mx-auto mb-10">
          <span className="text-xs font-bold text-cyan-400 uppercase tracking-widest bg-cyan-500/10 px-3 py-1 rounded-full border border-cyan-500/30">
            Autonomous Engine
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-3 font-heading">
            The 8-Stage Smart Waste Pipeline
          </h2>
          <p className="text-slate-400 mt-2 text-sm">
            Click any step to inspect the algorithm, technical stack, latency metrics, and sample data output.
          </p>
        </div>

        {/* Stepper Buttons Ribbon */}
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 mb-6">
          {PIPELINE_STEPS.map((item, idx) => (
            <button
              key={item.id}
              onClick={() => setActiveStepIndex(idx)}
              className={`p-2.5 rounded-xl border text-center transition-all ${
                activeStepIndex === idx
                  ? 'bg-gradient-to-b from-emerald-500/20 to-teal-500/20 border-emerald-500 text-white shadow-lg shadow-emerald-950/60 scale-105'
                  : 'bg-[#0b0f19] border-slate-800 text-slate-400 hover:text-white hover:border-slate-700'
              }`}
            >
              <div className="text-xl mb-1">{item.icon}</div>
              <div className="text-[11px] font-bold truncate">{item.title.split(' ')[0]}</div>
              <div className="text-[9px] font-mono text-emerald-400">Step 0{item.step}</div>
            </button>
          ))}
        </div>

        {/* Active Step Detailed Inspector Card */}
        {PIPELINE_STEPS[activeStepIndex] && (
          <div className="glass-panel rounded-2xl p-6 sm:p-8 border border-slate-800 shadow-2xl bg-gradient-to-r from-[#0b0f19] via-[#0b0f19] to-emerald-950/20">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 border-b border-slate-800 pb-4 mb-6">
              <div className="flex items-center gap-4">
                <div className="w-14 h-14 rounded-2xl bg-emerald-500/10 border border-emerald-500/30 text-3xl flex items-center justify-center text-emerald-400 shadow-inner">
                  {PIPELINE_STEPS[activeStepIndex].icon}
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-xs font-bold font-mono text-emerald-400">STAGE 0{PIPELINE_STEPS[activeStepIndex].step}</span>
                    <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-slate-900 border border-slate-800 text-slate-300">
                      {PIPELINE_STEPS[activeStepIndex].badge}
                    </span>
                  </div>
                  <h3 className="text-xl sm:text-2xl font-bold text-white font-heading mt-0.5">
                    {PIPELINE_STEPS[activeStepIndex].title}
                  </h3>
                </div>
              </div>

              <div className="flex items-center gap-3">
                <span className="text-xs font-mono text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-3 py-1.5 rounded-xl font-bold">
                  ⚡ {PIPELINE_STEPS[activeStepIndex].metric}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-center">
              <div>
                <p className="text-slate-300 text-sm leading-relaxed mb-4">
                  {PIPELINE_STEPS[activeStepIndex].desc}
                </p>
                <div className="text-xs font-mono text-slate-400 space-y-1">
                  <div><strong>Tech Stack:</strong> {PIPELINE_STEPS[activeStepIndex].tech}</div>
                  <div><strong>API Dependency:</strong> ₹0 Paid Cost (Local AI + OpenStreetMap)</div>
                </div>
              </div>

              {/* Sample JSON / Payload Output Box */}
              <div className="p-4 rounded-xl bg-[#030712] border border-slate-800 font-mono text-xs text-emerald-300 overflow-x-auto shadow-inner">
                <div className="text-[10px] text-slate-500 uppercase pb-1 border-b border-slate-800 mb-2">Live Pipeline Data Sample</div>
                <pre>{PIPELINE_STEPS[activeStepIndex].output}</pre>
              </div>
            </div>
          </div>
        )}
      </section>

      {/* ============================================================
          SECTION 5: INTERACTIVE ENVIRONMENTAL & COST SAVINGS CALCULATOR
          ============================================================ */}
      <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="glass-panel rounded-3xl p-6 sm:p-10 border border-slate-800 shadow-2xl bg-gradient-to-br from-[#0b0f19] via-[#0b0f19] to-teal-950/30">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <span className="text-xs font-bold text-teal-400 uppercase tracking-widest bg-teal-500/10 px-3 py-1 rounded-full border border-teal-500/30">
              Impact Calculator
            </span>
            <h2 className="text-2xl sm:text-3xl font-extrabold text-white mt-3 font-heading">
              Calculate Your City's Fuel & Carbon Savings
            </h2>
            <p className="text-slate-400 mt-2 text-xs sm:text-sm">
              Adjust your municipality's population and waste volume to project annual environmental and fiscal benefits.
            </p>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center">
            {/* Input Controls */}
            <div className="lg:col-span-5 space-y-6">
              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Ward Population:</span>
                  <span className="text-emerald-400 font-extrabold font-mono">{population.toLocaleString()} Residents</span>
                </div>
                <input
                  type="range"
                  min="20000"
                  max="500000"
                  step="10000"
                  value={population}
                  onChange={(e) => setPopulation(Number(e.target.value))}
                  className="w-full accent-emerald-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>

              <div className="space-y-2">
                <div className="flex justify-between text-xs font-mono">
                  <span className="text-slate-300">Daily Waste Generated:</span>
                  <span className="text-cyan-400 font-extrabold font-mono">{dailyWasteTons} Tons / day</span>
                </div>
                <input
                  type="range"
                  min="10"
                  max="150"
                  step="5"
                  value={dailyWasteTons}
                  onChange={(e) => setDailyWasteTons(Number(e.target.value))}
                  className="w-full accent-cyan-500 bg-slate-800 h-2 rounded-lg cursor-pointer"
                />
              </div>
            </div>

            {/* Impact Metric Cards */}
            <div className="lg:col-span-7 grid grid-cols-2 gap-4">
              <div className="p-4 sm:p-5 rounded-2xl bg-[#030712]/90 border border-slate-800 text-center shadow-lg">
                <div className="text-2xl mb-1">⛽</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-emerald-400 font-heading">
                  {calculatedSavings.fuelSavedLiters.toLocaleString()} L
                </div>
                <div className="text-xs text-slate-400 mt-1">Fleet Fuel Saved / Mo</div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#030712]/90 border border-slate-800 text-center shadow-lg">
                <div className="text-2xl mb-1">🌱</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-teal-400 font-heading">
                  {calculatedSavings.co2Tons} Tons
                </div>
                <div className="text-xs text-slate-400 mt-1">CO₂ Emissions Avoided</div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#030712]/90 border border-slate-800 text-center shadow-lg">
                <div className="text-2xl mb-1">⚡</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-amber-400 font-heading">
                  -{calculatedSavings.responseSpeedReduction}%
                </div>
                <div className="text-xs text-slate-400 mt-1">Faster Resolution SLA</div>
              </div>

              <div className="p-4 sm:p-5 rounded-2xl bg-[#030712]/90 border border-slate-800 text-center shadow-lg">
                <div className="text-2xl mb-1">💰</div>
                <div className="text-2xl sm:text-3xl font-extrabold text-purple-400 font-heading">
                  ₹{calculatedSavings.costSavedInLacs} Lacs
                </div>
                <div className="text-xs text-slate-400 mt-1">Annual Budget Savings</div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ============================================================
          SECTION 6: STAKEHOLDER PORTAL ACCESS
          ============================================================ */}
      <section id="roles" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
        <div className="text-center max-w-2xl mx-auto mb-10">
          <h2 className="text-2xl sm:text-3xl font-bold text-white font-heading">One Platform. Three Tailored Portals.</h2>
          <p className="text-slate-400 text-xs sm:text-sm mt-2">Sign in to access your role-specific dashboard and municipal workflows.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
          {[
            {
              role: 'Citizen',
              icon: '👤',
              desc: 'Instant camera reporting, automated GPS geo-pinning, live ticket status, and community cleanliness leaderboard.',
              btn: 'Sign In to Citizen Portal',
              link: '/login',
              color: 'from-emerald-500/20 to-teal-500/20 border-emerald-500/40 hover:border-emerald-400',
            },
            {
              role: 'Municipal Officer (Admin)',
              icon: '⚡',
              desc: 'Interactive Leaflet GIS map, XGBoost 12h hotspot forecaster, OR-Tools fleet route generator & priority queue.',
              btn: 'Sign In to Admin Command',
              link: '/login',
              color: 'from-teal-500/20 to-cyan-500/20 border-teal-500/40 hover:border-teal-400',
            },
            {
              role: 'Fleet Driver',
              icon: '🚛',
              desc: 'Turn-by-turn stop routing, compactor truck capacity gauge & mandatory before/after cleaning photo verification.',
              btn: 'Sign In to Driver Portal',
              link: '/login',
              color: 'from-sky-500/20 to-indigo-500/20 border-sky-500/40 hover:border-sky-400',
            },
          ].map((item) => (
            <div
              key={item.role}
              className={`p-6 rounded-2xl border bg-gradient-to-b ${item.color} text-center flex flex-col justify-between shadow-xl transition-all duration-300 hover:-translate-y-1.5`}
            >
              <div>
                <div className="text-4xl mb-3">{item.icon}</div>
                <h3 className="text-lg font-bold text-white mb-2 font-heading">{item.role}</h3>
                <p className="text-xs text-slate-300 leading-relaxed mb-6">{item.desc}</p>
              </div>
              <Link
                to={item.link}
                className="w-full py-3 px-4 rounded-xl bg-slate-950 hover:bg-emerald-500 text-white hover:text-black text-xs font-bold transition-all shadow-md block"
              >
                {item.btn} →
              </Link>
            </div>
          ))}
        </div>
      </section>

      {/* ============================================================
          FOOTER
          ============================================================ */}
      <footer className="py-12 border-t border-slate-800/80 text-center text-xs text-slate-500 bg-[#030712]">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row items-center justify-between gap-4">
          <div className="text-left">
            <p className="font-bold text-slate-300">🌿 NIRVANA — Autonomous Smart Waste Intelligence Platform</p>
            <p className="mt-1 text-slate-500">Autonomous Smart City Infrastructure • Zero Paid API Dependency • OpenStreetMap & Local AI</p>
          </div>
          <div className="flex items-center gap-3 text-slate-400 font-mono text-[11px]">
            <span>React 19</span>
            <span>•</span>
            <span>Vite</span>
            <span>•</span>
            <span>Leaflet</span>
            <span>•</span>
            <span>Recharts</span>
            <span>•</span>
            <span>PyTorch YOLO</span>
          </div>
        </div>
      </footer>
    </div>
  );
}
