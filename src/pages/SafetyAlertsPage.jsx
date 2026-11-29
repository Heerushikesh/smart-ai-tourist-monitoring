import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertOctagon,
  BellRing,
  CheckCircle2,
  Clock,
  Cpu,
  MapPin,
  ShieldAlert,
  Siren,
  Users,
  WifiOff,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

export function SafetyAlertsPage() {
  const {
    alerts,
    triggerAIScenario,
    acknowledgeAlert,
    resolveAlert,
    escalateAlertToSOS,
    setActivePage,
  } = useSystem();

  const [tab, setTab] = useState('active'); // 'active' | 'history' | 'all'
  const [severityFilter, setSeverityFilter] = useState('All');

  const simulationButtons = [
    {
      id: 'restricted_zone',
      title: 'Restricted Zone Breach',
      desc: 'Simulate tourist entering geofenced cliff or maritime exclusion perimeter.',
      icon: AlertOctagon,
      color: 'border-rose-500/40 bg-rose-500/10 hover:bg-rose-500/20 text-rose-200',
      iconColor: 'text-rose-400',
    },
    {
      id: 'inactive_tourist',
      title: 'Missing / Inactive Signal',
      desc: 'Simulate prolonged wearable inactivity or GPS signal drop.',
      icon: WifiOff,
      color: 'border-amber-500/40 bg-amber-500/10 hover:bg-amber-500/20 text-amber-200',
      iconColor: 'text-amber-400',
    },
    {
      id: 'crowd_density',
      title: 'Unusual Crowd Density',
      desc: 'Simulate AI vision crowd-compression surge at tourist hotspot.',
      icon: Users,
      color: 'border-cyan-500/40 bg-cyan-500/10 hover:bg-cyan-500/20 text-cyan-200',
      iconColor: 'text-cyan-400',
    },
    {
      id: 'distress_signal',
      title: 'Danger / Biometric Distress',
      desc: 'Simulate sudden fall impact or critical heart-rate distress anomaly.',
      icon: Activity,
      color: 'border-purple-500/40 bg-purple-500/10 hover:bg-purple-500/20 text-purple-200',
      iconColor: 'text-purple-400',
    },
  ];

  const filteredAlerts = useMemo(() => {
    return alerts.filter((a) => {
      const tabMatch =
        tab === 'all' ? true : tab === 'active' ? !a.resolved : a.resolved;
      const sevMatch =
        severityFilter === 'All' || a.severity === severityFilter;
      return tabMatch && sevMatch;
    });
  }, [alerts, tab, severityFilter]);

  const activeCount = alerts.filter((a) => !a.resolved).length;
  const historyCount = alerts.filter((a) => a.resolved).length;

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* AI Threat Simulation Engine */}
      <div className="glass-panel rounded-2xl p-5 space-y-4">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div>
            <div className="flex items-center gap-2 text-xs font-mono-tech uppercase tracking-wider text-cyan-400">
              <Cpu className="h-4 w-4" />
              AI Anomaly & Safety Detection Simulator
            </div>
            <h2 className="mt-1 font-display text-lg font-bold text-white">
              Trigger Real-Time AI Threat Scenarios
            </h2>
          </div>
          <span className="inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-300">
            <span className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse" />
            4 Neural Engines Online
          </span>
        </div>

        <div className="grid gap-3 sm:grid-cols-2 lg:grid-cols-4">
          {simulationButtons.map((sim) => {
            const Icon = sim.icon;
            return (
              <button
                key={sim.id}
                onClick={() => triggerAIScenario(sim.id)}
                className={`group rounded-2xl border p-4 text-left transition ${sim.color}`}
              >
                <div className="flex items-center justify-between">
                  <Icon className={`h-5 w-5 ${sim.iconColor}`} />
                  <span className="rounded-md bg-black/30 px-2 py-0.5 text-[10px] font-mono-tech uppercase">
                    Simulate
                  </span>
                </div>
                <p className="mt-3 font-display text-sm font-semibold text-white">
                  {sim.title}
                </p>
                <p className="mt-1 text-xs leading-relaxed text-slate-300/90">
                  {sim.desc}
                </p>
              </button>
            );
          })}
        </div>
      </div>

      {/* Filter Tabs & Severity Controls */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="flex items-center gap-2">
          <button
            onClick={() => setTab('active')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition ${
              tab === 'active'
                ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
            }`}
          >
            Active Alerts ({activeCount})
          </button>
          <button
            onClick={() => setTab('history')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition ${
              tab === 'history'
                ? 'border-purple-400/50 bg-purple-500/20 text-purple-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
            }`}
          >
            Alert History ({historyCount})
          </button>
          <button
            onClick={() => setTab('all')}
            className={`rounded-xl px-4 py-2 text-xs font-semibold border transition ${
              tab === 'all'
                ? 'border-slate-500 bg-slate-800 text-white'
                : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
            }`}
          >
            All ({alerts.length})
          </button>
        </div>

        <div className="flex flex-wrap items-center gap-1.5">
          {['All', 'Critical', 'High', 'Medium', 'Low'].map((sev) => (
            <button
              key={sev}
              onClick={() => setSeverityFilter(sev)}
              className={`rounded-lg px-2.5 py-1.5 text-[11px] font-semibold border transition ${
                severityFilter === sev
                  ? 'border-cyan-400/40 bg-cyan-500/15 text-cyan-200'
                  : 'border-slate-800 bg-slate-950/60 text-slate-400 hover:text-white'
              }`}
            >
              {sev}
            </button>
          ))}
        </div>
      </div>

      {/* Alerts List */}
      <div className="space-y-3.5">
        {filteredAlerts.map((alert) => (
          <div
            key={alert.id}
            className={`glass-card rounded-2xl p-5 border-l-4 ${
              alert.resolved
                ? 'border-l-emerald-500/60 opacity-85'
                : alert.severity === 'Critical'
                ? 'border-l-rose-500 glow-danger'
                : alert.severity === 'High'
                ? 'border-l-orange-500'
                : 'border-l-amber-400'
            }`}
          >
            <div className="flex flex-col lg:flex-row lg:items-start justify-between gap-4">
              <div className="space-y-2.5 flex-1">
                <div className="flex flex-wrap items-center gap-2.5">
                  <StatusBadge status={alert.severity} pulse={!alert.resolved} size="md" />
                  <span className="font-mono-tech text-xs text-slate-400">
                    {alert.id}
                  </span>
                  <span className="rounded-md bg-slate-800/80 border border-slate-700/70 px-2 py-0.5 text-[11px] text-cyan-300">
                    {alert.source} • {alert.confidence}% confidence
                  </span>
                  {alert.resolved ? (
                    <span className="inline-flex items-center gap-1 rounded-full bg-emerald-500/15 border border-emerald-400/30 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                      <CheckCircle2 className="h-3 w-3" /> Resolved
                    </span>
                  ) : alert.acknowledged ? (
                    <span className="rounded-full bg-blue-500/15 border border-blue-400/30 px-2.5 py-0.5 text-[11px] font-medium text-blue-300">
                      Acknowledged
                    </span>
                  ) : null}
                </div>

                <div>
                  <h3 className="font-display text-base sm:text-lg font-bold text-white flex items-center gap-2">
                    <BellRing className="h-4 w-4 text-cyan-400 shrink-0" />
                    {alert.type} — {alert.touristName}{' '}
                    <span className="font-mono-tech text-xs font-normal text-slate-400">
                      ({alert.touristId})
                    </span>
                  </h3>
                  <p className="mt-1 text-sm text-slate-300">{alert.description}</p>
                </div>

                <div className="flex flex-wrap items-center gap-4 text-xs text-slate-400">
                  <span className="inline-flex items-center gap-1.5 text-slate-300">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400" />
                    {alert.location}
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <Clock className="h-3.5 w-3.5 text-purple-400" />
                    {alert.timestamp}
                  </span>
                </div>

                <div className="rounded-xl border border-cyan-500/20 bg-cyan-950/25 px-3.5 py-2.5 text-xs">
                  <span className="font-semibold text-cyan-300">Recommended Action: </span>
                  <span className="text-slate-200">{alert.recommendedAction}</span>
                </div>
              </div>

              {/* Alert Action Buttons */}
              <div className="flex flex-wrap lg:flex-col gap-2 shrink-0 lg:w-44">
                <button
                  onClick={() => setActivePage('map', alert.touristId)}
                  className="flex-1 rounded-xl border border-slate-700 bg-slate-900/80 px-3 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                >
                  Locate on Map
                </button>

                {!alert.resolved && (
                  <>
                    {!alert.acknowledged && (
                      <button
                        onClick={() => acknowledgeAlert(alert.id)}
                        className="flex-1 rounded-xl border border-blue-500/40 bg-blue-500/15 px-3 py-2 text-xs font-semibold text-blue-200 hover:bg-blue-500/25 transition"
                      >
                        Acknowledge
                      </button>
                    )}
                    <button
                      onClick={() => escalateAlertToSOS(alert.id)}
                      className="flex-1 inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/20 px-3 py-2 text-xs font-semibold text-rose-200 hover:bg-rose-500/35 transition"
                    >
                      <Siren className="h-3.5 w-3.5" />
                      Escalate SOS
                    </button>
                    <button
                      onClick={() => resolveAlert(alert.id)}
                      className="flex-1 rounded-xl border border-emerald-500/40 bg-emerald-500/15 px-3 py-2 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
                    >
                      Mark Resolved
                    </button>
                  </>
                )}
              </div>
            </div>
          </div>
        ))}

        {filteredAlerts.length === 0 && (
          <div className="glass-card rounded-2xl p-10 text-center text-sm text-slate-400">
            <ShieldAlert className="mx-auto mb-2 h-8 w-8 text-slate-500" />
            No alerts found in this view. Try simulating an AI detection event above.
          </div>
        )}
      </div>
    </div>
  );
}
