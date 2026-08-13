import { Link } from 'react-router-dom';
import { KPICard } from '../../components/common/KPICard';

export default function LandingPage() {
  return (
    <div className="min-h-screen bg-[#030712] text-slate-100 selection:bg-emerald-500 selection:text-white">
      {/* Hero Section */}
      <header className="relative overflow-hidden pt-12 pb-24 border-b border-slate-800/80 bg-gradient-to-b from-[#0b0f19] via-[#030712] to-[#030712]">
        {/* Glow Effects */}
        <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[600px] h-[350px] bg-emerald-500/15 blur-[120px] rounded-full pointer-events-none"></div>
        <div className="absolute top-1/3 right-10 w-[300px] h-[200px] bg-teal-500/10 blur-[90px] rounded-full pointer-events-none"></div>

        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative z-10 text-center">
          {/* SIH Hackathon Banner */}
          <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-emerald-500/10 border border-emerald-500/30 text-emerald-400 text-xs font-extrabold uppercase tracking-wider mb-8">
            <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping"></span>
            Smart India Hackathon Prototype • NIRVANA Platform
          </div>

          <h1 className="text-4xl sm:text-6xl lg:text-7xl font-extrabold text-white tracking-tight leading-[1.1] max-w-4xl mx-auto font-heading">
            Predict Waste Before It <br />
            <span className="bg-gradient-to-r from-emerald-400 via-teal-300 to-cyan-400 bg-clip-text text-transparent">
              Becomes a Problem
            </span>
          </h1>

          <p className="mt-6 text-lg sm:text-xl text-slate-300 max-w-2xl mx-auto font-normal leading-relaxed">
            AI-powered waste reporting, hotspot prediction and intelligent collection optimization for smarter, cleaner cities.
          </p>

          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <Link
              to="/register"
              className="px-8 py-4 rounded-xl text-base font-bold text-white bg-gradient-to-r from-emerald-600 to-teal-500 hover:from-emerald-500 hover:to-teal-400 shadow-lg shadow-emerald-950/60 transition-all transform hover:-translate-y-0.5 flex items-center gap-2"
            >
              <span>Report Waste Issue</span>
              <span>→</span>
            </Link>
            <a
              href="#city-status"
              className="px-8 py-4 rounded-xl text-base font-bold text-slate-200 glass-panel hover:bg-slate-800/80 transition-all border border-slate-700 hover:border-emerald-500/40"
            >
              View City Status
            </a>
          </div>

          {/* Core Workflow Ticker */}
          <div className="mt-16 pt-8 border-t border-slate-800/80 max-w-5xl mx-auto">
            <p className="text-xs uppercase font-bold tracking-widest text-slate-400 mb-4">Core Intelligence Workflow</p>
            <div className="flex flex-wrap items-center justify-center gap-2 text-xs font-bold text-slate-300">
              {['REPORT', 'DETECT (AI)', 'CLUSTER', 'PRIORITIZE', 'PREDICT', 'OPTIMIZE', 'COLLECT', 'VERIFY'].map((step, idx) => (
                <div key={step} className="flex items-center gap-2">
                  <span className="px-3 py-1.5 rounded-lg bg-[#0b0f19] border border-emerald-500/30 text-emerald-400 font-mono shadow-sm">
                    {step}
                  </span>
                  {idx < 7 && <span className="text-slate-600">→</span>}
                </div>
              ))}
            </div>
          </div>
        </div>
      </header>

      {/* Demo KPIs Section */}
      <section id="city-status" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 -mt-12 relative z-20">
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
          <KPICard title="Reports Processed" value="12,847" change="12.4%" isPositive icon="📋" subtitle="Total citizen issues" accentColor="emerald" />
          <KPICard title="Critical Incidents" value="5" isPositive={false} icon="🚨" subtitle="Awaiting collection" accentColor="rose" />
          <KPICard title="Active Vehicles" value="18" icon="🚛" subtitle="Tracked via GPS" accentColor="sky" />
          <KPICard title="Predicted Hotspots" value="7" icon="🔥" subtitle="12h risk forecast" accentColor="amber" />
          <KPICard title="Resolution Rate" value="94.2%" change="3.1%" isPositive icon="✅" subtitle="Verified clean" accentColor="purple" />
        </div>
      </section>

      {/* Innovation Features Grid */}
      <section id="innovations" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-24">
        <div className="text-center max-w-3xl mx-auto mb-16">
          <span className="text-xs font-bold text-emerald-400 uppercase tracking-widest bg-emerald-500/10 px-3 py-1 rounded-full border border-emerald-500/30">
            6 Core Innovations
          </span>
          <h2 className="text-3xl sm:text-4xl font-extrabold text-white mt-4 font-heading">
            Moving from Reactive to Predictive Waste Management
          </h2>
          <p className="text-slate-400 mt-3 text-base">
            NIRVANA leverages computer vision, predictive ML, and spatial optimization to act before problems escalate.
          </p>
        </div>

        <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
          {[
            {
              icon: '🤖',
              title: 'AI Waste Detection',
              desc: 'YOLO computer vision identifies waste categories (overflowing bin, mixed, plastic, burning) and estimates severity & overflow percentages.',
              tag: 'Computer Vision',
            },
            {
              icon: '🔥',
              title: 'Predictive Hotspot Intelligence',
              desc: 'XGBoost machine learning models predict waste accumulation zones 12–24 hours in advance using temporal & historical complaint data.',
              tag: 'Machine Learning',
            },
            {
              icon: '🔗',
              title: 'Duplicate Incident Clustering',
              desc: 'Spatial 2dsphere indexing and image similarity algorithms group redundant reports into unified incident clusters automatically.',
              tag: 'Geospatial AI',
            },
            {
              icon: '📊',
              title: 'Explainable Priority Engine',
              desc: 'Transparent priority scoring (0–100) combining AI severity, overflow score, hotspot risk, and collection delay with full factor breakdown.',
              tag: 'Scoring Engine',
            },
            {
              icon: '🛤️',
              title: 'Dynamic Route Optimization',
              desc: 'Google OR-Tools VRP solver generates fuel-efficient routes for collection fleets and dynamically re-routes when critical incidents occur.',
              tag: 'OR-Tools VRP',
            },
            {
              icon: '✅',
              title: 'Evidence-Based Verification',
              desc: 'Requires before & after collection photos from drivers, running automated visual comparison to verify waste clearing before closing tickets.',
              tag: 'Verification',
            },
          ].map((item) => (
            <div
              key={item.title}
              className="bg-[#0b0f19] p-6 rounded-2xl border border-slate-800 hover:border-emerald-500/40 hover:shadow-xl transition-all duration-300 group hover:-translate-y-1"
            >
              <div className="flex items-center justify-between mb-4">
                <div className="w-12 h-12 rounded-xl bg-emerald-500/10 border border-emerald-500/30 text-2xl flex items-center justify-center group-hover:scale-110 transition-transform text-emerald-400">
                  {item.icon}
                </div>
                <span className="text-[10px] font-mono font-bold text-emerald-400 bg-slate-900 border border-emerald-500/20 px-2 py-1 rounded">
                  {item.tag}
                </span>
              </div>
              <h3 className="text-xl font-bold text-white mb-2 font-heading">{item.title}</h3>
              <p className="text-slate-400 text-sm leading-relaxed">{item.desc}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Role Navigation Bar */}
      <section className="bg-[#0b0f19] border-y border-slate-800/80 py-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-12">
            <h2 className="text-2xl font-bold text-white font-heading">Multi-Role SIH Platform</h2>
            <p className="text-slate-400 text-sm mt-2">One single web application supporting 3 core user roles.</p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-5xl mx-auto">
            {[
              { role: 'Citizen', icon: '👤', desc: 'Report issues with GPS & photo, track status, view nearby waste incidents', link: '/login', btn: 'Citizen Portal' },
              { role: 'Admin', icon: '⚡', desc: 'Command center dashboard, live city GIS map, hotspot prediction, fleet & route engine', link: '/login', btn: 'Admin Command' },
              { role: 'Driver', icon: '🚛', desc: 'Field operations portal, assigned stop list, before/after resolution evidence upload', link: '/login', btn: 'Driver Portal' },
            ].map((item) => (
              <div key={item.role} className="bg-[#030712] p-6 rounded-2xl border border-slate-800 text-center flex flex-col justify-between shadow-lg">
                <div>
                  <div className="text-4xl mb-3">{item.icon}</div>
                  <h3 className="text-lg font-bold text-white mb-2 font-heading">{item.role}</h3>
                  <p className="text-xs text-slate-400 leading-relaxed mb-6">{item.desc}</p>
                </div>
                <Link
                  to={item.link}
                  className="w-full py-2.5 px-4 rounded-xl bg-slate-900 hover:bg-emerald-600 text-slate-200 hover:text-white text-xs font-bold transition-all border border-slate-700 hover:border-emerald-500"
                >
                  Access {item.btn}
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="py-12 border-t border-slate-800/80 text-center text-xs text-slate-500 bg-[#030712]">
        <p className="font-bold text-slate-300">🌿 NIRVANA — Smart Waste Management & Predictive Collection Platform</p>
        <p className="mt-2 text-slate-500">Built for Smart India Hackathon • ₹0 Paid API Requirement • OpenStreetMap & Local AI</p>
      </footer>
    </div>
  );
}
