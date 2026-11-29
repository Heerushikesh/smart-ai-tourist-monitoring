import React from 'react';
import {
  Activity,
  ArrowRight,
  BellRing,
  Cpu,
  MapPin,
  Radar,
  ShieldCheck,
  Siren,
  Sparkles,
  Users,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

export function LandingPage() {
  const { stats, setActivePage, tourists, alerts } = useSystem();

  const kpiCards = [
    {
      label: 'Tourists Monitored',
      value: stats.totalMonitored.toLocaleString(),
      sub: `${stats.trackedProfiles} live beacon profiles`,
      icon: Users,
      accent: 'from-cyan-500/20 to-blue-600/20 border-cyan-400/30 text-cyan-300',
    },
    {
      label: 'Active Alerts',
      value: stats.activeAlertsCount,
      sub: `${stats.emergencyCount} critical SOS active`,
      icon: BellRing,
      accent: 'from-amber-500/20 to-orange-600/20 border-amber-400/30 text-amber-300',
    },
    {
      label: 'Safe Tourists',
      value: stats.safeTotal.toLocaleString(),
      sub: '98.9% verified inside safe zones',
      icon: ShieldCheck,
      accent: 'from-emerald-500/20 to-teal-600/20 border-emerald-400/30 text-emerald-300',
    },
    {
      label: 'Response Teams Available',
      value: `${stats.availableRespondersCount}/${stats.totalResponders}`,
      sub: 'Avg AI dispatch ETA: 2.8 mins',
      icon: Siren,
      accent: 'from-purple-500/20 to-indigo-600/20 border-purple-400/30 text-purple-300',
    },
  ];

  const capabilities = [
    {
      icon: Radar,
      title: 'Predictive AI Geofencing',
      desc: 'Detects restricted-zone breaches, cliffside deviations, and high-tide coastal hazards before escalation.',
      action: () => setActivePage('map'),
      cta: 'Open Live Map',
    },
    {
      icon: Cpu,
      title: 'Behavioral & Biometric AI',
      desc: 'Continuous telemetry correlates inactivity, crowd compression, and heart-rate anomalies in real time.',
      action: () => setActivePage('alerts'),
      cta: 'Inspect AI Alerts',
    },
    {
      icon: Siren,
      title: 'Rapid SOS Coordination',
      desc: 'Automated incident routing pairs nearest medical, police, or drone units with live stage tracking.',
      action: () => setActivePage('emergency'),
      cta: 'Launch SOS Center',
    },
  ];

  const featuredTourists = tourists.slice(0, 4);
  const latestAlert = alerts.find((a) => !a.resolved) || alerts[0];

  return (
    <div className="relative">
      {/* Hero Section with Tourism Background Visual */}
      <section className="relative overflow-hidden border-b border-cyan-500/15">
        <div
          className="absolute inset-0 bg-cover bg-center bg-no-repeat scale-105 opacity-40"
          style={{ backgroundImage: "url('/hero-tourism.jpg')" }}
        />
        <div className="absolute inset-0 bg-gradient-to-b from-[#050814]/85 via-[#050814]/75 to-[#050814]" />
        <div className="absolute inset-0 bg-gradient-to-r from-[#050814] via-[#050814]/70 to-transparent" />
        <div className="absolute inset-0 grid-bg opacity-45" />

        <div className="relative mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:py-20">
          <div className="grid gap-10 lg:grid-cols-12 lg:items-center">
            {/* Hero Copy */}
            <div className="lg:col-span-7 space-y-6">
              <div className="inline-flex items-center gap-2 rounded-full border border-cyan-400/35 bg-cyan-500/10 px-3.5 py-1.5 text-xs font-medium text-cyan-200 backdrop-blur-md">
                <Sparkles className="h-3.5 w-3.5 text-cyan-300" />
                <span>Smart AI Tourist Monitoring and Response System</span>
              </div>

              <h1 className="font-display text-4xl font-bold tracking-tight text-white sm:text-5xl lg:text-6xl leading-[1.08]">
                Your Journey.{' '}
                <span className="bg-gradient-to-r from-cyan-300 via-blue-400 to-purple-400 bg-clip-text text-transparent">
                  Your Safety.
                </span>{' '}
                Our Intelligence.
              </h1>

              <p className="max-w-2xl text-base sm:text-lg leading-relaxed text-slate-300">
                An AI-powered smart-city safety command platform combining GPS
                beacon telemetry, automated geofencing, anomaly detection, and
                real-time emergency dispatch to protect every traveler across
                coastal corridors, heritage districts, and adventure trails.
              </p>

              <div className="flex flex-wrap items-center gap-4 pt-2">
                <button
                  onClick={() => setActivePage('dashboard')}
                  className="group inline-flex items-center gap-2.5 rounded-xl bg-gradient-to-r from-cyan-500 via-blue-600 to-purple-600 px-6 py-3.5 text-sm font-semibold text-white shadow-xl shadow-cyan-500/25 transition hover:scale-[1.02] hover:shadow-cyan-500/40"
                >
                  <Activity className="h-4 w-4" />
                  Explore Dashboard
                  <ArrowRight className="h-4 w-4 transition-transform group-hover:translate-x-1" />
                </button>

                <button
                  onClick={() => setActivePage('emergency')}
                  className="inline-flex items-center gap-2.5 rounded-xl border border-rose-500/45 bg-rose-500/15 px-6 py-3.5 text-sm font-semibold text-rose-200 backdrop-blur-md transition hover:bg-rose-500/25 hover:border-rose-400"
                >
                  <Siren className="h-4 w-4 text-rose-400" />
                  Emergency Assistance
                </button>

                <button
                  onClick={() => setActivePage('map')}
                  className="inline-flex items-center gap-2 rounded-xl border border-slate-700/80 bg-slate-900/70 px-5 py-3.5 text-sm font-medium text-slate-200 transition hover:border-cyan-400/40 hover:text-cyan-200"
                >
                  <MapPin className="h-4 w-4 text-cyan-400" />
                  Live Map
                </button>
              </div>
            </div>

            {/* Live AI Telemetry Preview Widget */}
            <div className="lg:col-span-5">
              <div className="glass-panel rounded-2xl p-5 glow-cyan">
                <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
                  <div className="flex items-center gap-2">
                    <span className="h-2.5 w-2.5 rounded-full bg-emerald-400 animate-pulse" />
                    <span className="text-xs font-mono-tech uppercase tracking-wider text-cyan-300">
                      Aurelia Bay AI Grid • Live
                    </span>
                  </div>
                  <span className="rounded-md bg-purple-500/15 border border-purple-400/30 px-2 py-0.5 text-[10px] font-mono-tech text-purple-300">
                    LATENCY 18ms
                  </span>
                </div>

                {latestAlert && (
                  <div className="mt-4 rounded-xl border border-rose-500/30 bg-rose-500/10 p-3.5">
                    <div className="flex items-center justify-between gap-2">
                      <span className="text-[11px] font-semibold uppercase tracking-wider text-rose-300">
                        Priority AI Signal
                      </span>
                      <StatusBadge status={latestAlert.severity} pulse />
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-white">
                      {latestAlert.type} — {latestAlert.touristName}
                    </p>
                    <p className="mt-1 text-xs text-slate-300 line-clamp-2">
                      {latestAlert.location} • {latestAlert.confidence}% AI confidence
                    </p>
                  </div>
                )}

                <div className="mt-4 space-y-2.5">
                  <div className="flex items-center justify-between text-xs text-slate-400">
                    <span>Active Tourist Telemetry Feed</span>
                    <button
                      onClick={() => setActivePage('dashboard')}
                      className="text-cyan-300 hover:underline"
                    >
                      View all →
                    </button>
                  </div>

                  {featuredTourists.map((t) => (
                    <div
                      key={t.id}
                      onClick={() => setActivePage('profiles', t.id)}
                      className="flex cursor-pointer items-center justify-between rounded-xl border border-slate-800/80 bg-slate-900/60 px-3.5 py-2.5 transition hover:border-cyan-400/40"
                    >
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium text-white">
                          {t.name}{' '}
                          <span className="font-mono-tech text-xs text-slate-400">
                            ({t.id})
                          </span>
                        </p>
                        <p className="truncate text-xs text-slate-400">{t.location}</p>
                      </div>
                      <StatusBadge status={t.status} />
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

          {/* 4 Key Statistics Cards */}
          <div className="mt-12 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
            {kpiCards.map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.label}
                  className="glass-card rounded-2xl p-5 flex items-start justify-between gap-4"
                >
                  <div>
                    <p className="text-xs font-medium uppercase tracking-wider text-slate-400">
                      {card.label}
                    </p>
                    <p className="mt-2 font-display text-3xl font-bold text-white">
                      {card.value}
                    </p>
                    <p className="mt-1 text-xs text-slate-400">{card.sub}</p>
                  </div>
                  <div
                    className={`flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border bg-gradient-to-br ${card.accent}`}
                  >
                    <Icon className="h-5 w-5" />
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* Capabilities Showcase */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 mb-8">
          <div>
            <p className="text-xs font-mono-tech uppercase tracking-widest text-cyan-400">
              Platform Architecture
            </p>
            <h2 className="mt-1 font-display text-2xl sm:text-3xl font-bold text-white">
              Autonomous Smart-City Protection Modules
            </h2>
          </div>
          <button
            onClick={() => setActivePage('about')}
            className="text-sm font-medium text-cyan-300 hover:text-cyan-200 transition"
          >
            Read full system architecture →
          </button>
        </div>

        <div className="grid gap-5 md:grid-cols-3">
          {capabilities.map((cap) => {
            const Icon = cap.icon;
            return (
              <div
                key={cap.title}
                className="glass-card rounded-2xl p-6 flex flex-col justify-between"
              >
                <div>
                  <div className="flex h-12 w-12 items-center justify-center rounded-xl border border-cyan-500/30 bg-gradient-to-br from-cyan-500/20 to-purple-600/20 text-cyan-300">
                    <Icon className="h-6 w-6" />
                  </div>
                  <h3 className="mt-4 font-display text-lg font-semibold text-white">
                    {cap.title}
                  </h3>
                  <p className="mt-2 text-sm leading-relaxed text-slate-400">
                    {cap.desc}
                  </p>
                </div>
                <button
                  onClick={cap.action}
                  className="mt-5 inline-flex items-center gap-1.5 text-sm font-semibold text-cyan-300 hover:text-cyan-200 transition"
                >
                  {cap.cta}
                  <ArrowRight className="h-4 w-4" />
                </button>
              </div>
            );
          })}
        </div>
      </section>
    </div>
  );
}
