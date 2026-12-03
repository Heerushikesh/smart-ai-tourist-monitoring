import React from 'react';
import {
  Activity,
  BellRing,
  Cpu,
  Globe2,
  Layers,
  MapPin,
  Radar,
  ShieldCheck,
  Siren,
  Sparkles,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';

export function AboutProjectPage() {
  const { setActivePage } = useSystem();

  const aiModules = [
    {
      icon: Radar,
      title: 'Geofence Boundary Intelligence',
      desc: 'Dynamic polygon boundaries distinguish verified tourism corridors from restricted cliffside, maritime, or construction zones, issuing instant predictive warnings upon perimeter approach.',
    },
    {
      icon: Activity,
      title: 'Behavioral & Biometric Anomaly Detection',
      desc: 'Multi-sensor fusion correlates GPS movement velocity, prolonged inactivity, and wearable heart-rate spikes to identify falls, heat stress, or potential distress before a manual SOS is pressed.',
    },
    {
      icon: Cpu,
      title: 'Crowd Density & Hotspot Vision',
      desc: 'Real-time spatial clustering detects abnormal pedestrian compression at ferry terminals, plazas, and promenades so authorities can open overflow routes proactively.',
    },
    {
      icon: Siren,
      title: 'Automated Emergency Dispatch Engine',
      desc: 'Matches active SOS incidents to the closest available medical, police, maritime, or aerial drone rescue unit and tracks progress from Alert Received through Resolution.',
    },
  ];

  const safetyImpacts = [
    {
      metric: '< 3 mins',
      label: 'Target Dispatch Velocity',
      detail: 'Eliminates manual call-center bottlenecks by auto-forwarding exact GPS coordinates and emergency contacts.',
    },
    {
      metric: '24/7',
      label: 'Proactive Risk Prevention',
      detail: 'Warns travelers before entering hazardous coastal tides or unlit restricted trails.',
    },
    {
      metric: '100%',
      label: 'End-to-End Traceability',
      detail: 'Maintains unified audit logs of alerts, responder assignments, and family notifications.',
    },
  ];

  const techStack = [
    'React 19 + Vite',
    'Tailwind CSS v4 Glassmorphism UI',
    'Node.js + Express REST API',
    'SQLite (node:sqlite) Database',
    'Recharts Telemetry Analytics',
    'Lucide Vector Iconography',
    'Real-Time GPS & Biometric Stream',
  ];

  return (
    <div className="mx-auto max-w-7xl space-y-8 px-4 py-6 sm:px-6">
      {/* Purpose Hero Card */}
      <div className="glass-panel rounded-2xl p-6 sm:p-8 relative overflow-hidden">
        <div className="absolute -right-20 -top-20 h-64 w-64 rounded-full bg-cyan-500/10 blur-3xl pointer-events-none" />
        <div className="relative space-y-4 max-w-3xl">
          <span className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3 py-1 text-xs font-mono-tech uppercase tracking-wider text-cyan-300">
            <Sparkles className="h-3.5 w-3.5" />
            Smart-City Tourism Safety Architecture
          </span>
          <h2 className="font-display text-2xl sm:text-3xl font-bold text-white">
            About the Smart AI Tourist Monitoring and Response System
          </h2>
          <p className="text-sm sm:text-base leading-relaxed text-slate-300">
            Tourists exploring unfamiliar cities, coastal cliffs, and crowded heritage hubs often face delayed emergency assistance due to language barriers, imprecise location reporting, and fragmented agency coordination. This platform unifies AI anomaly detection, live GPS telemetry, geofencing, and emergency dispatch into one intelligent command center.
          </p>
        </div>
      </div>

      {/* How the Platform Improves Tourist Safety */}
      <section className="space-y-4">
        <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
          <ShieldCheck className="h-5 w-5 text-emerald-400" />
          How the Platform Improves Tourist Safety
        </h3>
        <div className="grid gap-4 md:grid-cols-3">
          {safetyImpacts.map((item) => (
            <div key={item.label} className="glass-card rounded-2xl p-5 space-y-2">
              <p className="font-display text-3xl font-bold bg-gradient-to-r from-cyan-300 to-purple-400 bg-clip-text text-transparent">
                {item.metric}
              </p>
              <p className="font-semibold text-white text-sm">{item.label}</p>
              <p className="text-xs leading-relaxed text-slate-400">{item.detail}</p>
            </div>
          ))}
        </div>
      </section>

      {/* AI Features & Technologies */}
      <section className="space-y-4">
        <h3 className="font-display text-xl font-bold text-white flex items-center gap-2">
          <Cpu className="h-5 w-5 text-cyan-400" />
          Core AI Engines & Platform Capabilities
        </h3>
        <div className="grid gap-4 md:grid-cols-2">
          {aiModules.map((mod) => {
            const Icon = mod.icon;
            return (
              <div key={mod.title} className="glass-card rounded-2xl p-5 flex gap-4">
                <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-cyan-500/15 text-cyan-300">
                  <Icon className="h-5 w-5" />
                </div>
                <div>
                  <h4 className="font-display text-base font-semibold text-white">
                    {mod.title}
                  </h4>
                  <p className="mt-1.5 text-xs sm:text-sm leading-relaxed text-slate-400">
                    {mod.desc}
                  </p>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* End-to-End Safety Pipeline */}
      <section className="glass-panel rounded-2xl p-6 space-y-4">
        <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
          <Layers className="h-5 w-5 text-purple-400" />
          Real-Time Detection to Resolution Workflow
        </h3>
        <div className="grid gap-3 sm:grid-cols-4">
          {[
            { icon: MapPin, step: '1. Telemetry Capture', desc: 'Wearables & mobile beacons stream GPS, speed, and heart rate.' },
            { icon: Cpu, step: '2. AI Risk Scoring', desc: 'Geofence & behavioral models score anomalies in milliseconds.' },
            { icon: BellRing, step: '3. Smart Alerting', desc: 'Operators receive prioritized alerts with recommended actions.' },
            { icon: Siren, step: '4. Coordinated Rescue', desc: 'Nearest responders dispatch & track incident until resolved.' },
          ].map((s) => {
            const Icon = s.icon;
            return (
              <div
                key={s.step}
                className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2"
              >
                <Icon className="h-5 w-5 text-cyan-300" />
                <p className="font-display text-sm font-semibold text-white">{s.step}</p>
                <p className="text-xs text-slate-400">{s.desc}</p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Technology Stack & Quick Launch */}
      <div className="glass-card rounded-2xl p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6">
        <div className="space-y-3">
          <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Globe2 className="h-5 w-5 text-cyan-400" />
            Technology Stack
          </h3>
          <div className="flex flex-wrap gap-2">
            {techStack.map((tech) => (
              <span
                key={tech}
                className="rounded-lg border border-cyan-500/25 bg-cyan-500/10 px-3 py-1.5 text-xs font-medium text-cyan-200"
              >
                {tech}
              </span>
            ))}
          </div>
        </div>

        <div className="flex flex-wrap gap-2.5 shrink-0">
          <button
            onClick={() => setActivePage('dashboard')}
            className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2.5 text-xs font-semibold text-white hover:opacity-95 transition"
          >
            Open AI Dashboard
          </button>
          <button
            onClick={() => setActivePage('emergency')}
            className="rounded-xl border border-rose-500/40 bg-rose-500/15 px-5 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/25 transition"
          >
            Test SOS Dispatch
          </button>
        </div>
      </div>
    </div>
  );
}
