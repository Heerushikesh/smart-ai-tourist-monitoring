import React, { useMemo, useState } from 'react';
import {
  Activity,
  AlertTriangle,
  Battery,
  HeartPulse,
  MapPin,
  Radio,
  Search,
  ShieldCheck,
  Siren,
  SlidersHorizontal,
  UserCheck,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

export function MonitoringDashboard() {
  const {
    tourists,
    stats,
    liveMonitoring,
    setLiveMonitoring,
    lastSyncTime,
    setActivePage,
    triggerSOS,
    triggerAIScenario,
  } = useSystem();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [zoneFilter, setZoneFilter] = useState('All');
  const [sortBy, setSortBy] = useState('risk');

  const uniqueZones = useMemo(() => {
    const names = Array.from(new Set(tourists.map((t) => t.location.split('(')[0].trim())));
    return ['All', ...names];
  }, [tourists]);

  const filteredTourists = useMemo(() => {
    return tourists
      .filter((t) => {
        const matchesStatus = statusFilter === 'All' || t.status === statusFilter;
        const matchesZone =
          zoneFilter === 'All' || t.location.toLowerCase().includes(zoneFilter.toLowerCase());
        const q = search.trim().toLowerCase();
        const matchesSearch =
          !q ||
          t.id.toLowerCase().includes(q) ||
          t.name.toLowerCase().includes(q) ||
          t.location.toLowerCase().includes(q) ||
          t.nationality.toLowerCase().includes(q);
        return matchesStatus && matchesZone && matchesSearch;
      })
      .sort((a, b) => {
        if (sortBy === 'risk') return b.aiRiskScore - a.aiRiskScore;
        if (sortBy === 'recent') return a.lastUpdateSec - b.lastUpdateSec;
        return a.name.localeCompare(b.name);
      });
  }, [tourists, statusFilter, zoneFilter, search, sortBy]);

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Live Monitoring Banner */}
      <div className="glass-panel rounded-2xl p-4 sm:p-5 flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div className="flex items-start sm:items-center gap-3.5">
          <div className="relative flex h-12 w-12 shrink-0 items-center justify-center rounded-xl border border-cyan-400/35 bg-cyan-500/15 text-cyan-300">
            <Radio className="h-6 w-6" />
            {liveMonitoring && (
              <span className="absolute -right-1 -top-1 h-3 w-3 rounded-full bg-emerald-400 ring-2 ring-[#070b1a] animate-pulse" />
            )}
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="font-display text-lg font-bold text-white">
                Real-Time AI Telemetry & Status Monitor
              </h2>
              <span
                className={`rounded-full px-2.5 py-0.5 text-[11px] font-mono-tech ${
                  liveMonitoring
                    ? 'bg-emerald-500/15 text-emerald-300 border border-emerald-400/30'
                    : 'bg-slate-800 text-slate-400 border border-slate-700'
                }`}
              >
                {liveMonitoring ? 'LIVE STREAMING (3.5s)' : 'STREAM PAUSED'}
              </span>
            </div>
            <p className="mt-1 text-xs sm:text-sm text-slate-400">
              Continuous GPS, biometric heart-rate, and geofence risk scoring • Last telemetry sync:{' '}
              <span className="font-mono-tech text-cyan-300">
                {lastSyncTime.toLocaleTimeString()}
              </span>
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <button
            onClick={() => setLiveMonitoring(!liveMonitoring)}
            className={`rounded-xl border px-3.5 py-2 text-xs font-semibold transition ${
              liveMonitoring
                ? 'border-cyan-400/35 bg-cyan-500/15 text-cyan-200 hover:bg-cyan-500/25'
                : 'border-emerald-400/35 bg-emerald-500/15 text-emerald-200 hover:bg-emerald-500/25'
            }`}
          >
            {liveMonitoring ? 'Pause Live Stream' : 'Resume Live Stream'}
          </button>
          <button
            onClick={() => triggerAIScenario('restricted_zone')}
            className="rounded-xl border border-purple-400/35 bg-purple-500/15 px-3.5 py-2 text-xs font-semibold text-purple-200 transition hover:bg-purple-500/25"
          >
            + Simulate Anomaly
          </button>
        </div>
      </div>

      {/* KPI Strip */}
      <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Tracked Profiles</span>
            <Activity className="h-4 w-4 text-cyan-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-white">
            {stats.trackedProfiles}
          </p>
          <p className="mt-1 text-[11px] text-cyan-300/80">
            +{stats.totalMonitored.toLocaleString()} mesh beacons
          </p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Safe Status</span>
            <ShieldCheck className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-emerald-300">
            {stats.safeCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Within verified safe zones</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Warning Flags</span>
            <AlertTriangle className="h-4 w-4 text-amber-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-amber-300">
            {stats.warningCount}
          </p>
          <p className="mt-1 text-[11px] text-slate-400">Proximity or inactivity watch</p>
        </div>

        <div className="glass-card rounded-2xl p-4">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Active Emergencies</span>
            <Siren className="h-4 w-4 text-rose-400" />
          </div>
          <p className="mt-2 font-display text-2xl font-bold text-rose-300">
            {stats.emergencyCount}
          </p>
          <p className="mt-1 text-[11px] text-rose-300/80">Immediate dispatch priority</p>
        </div>
      </div>

      {/* Search & Filter Controls */}
      <div className="glass-card rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search by Tourist ID, name, country, or location..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/70 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Safe', 'Warning', 'Emergency'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition border ${
                statusFilter === status
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}

          <div className="flex items-center gap-2 ml-1">
            <SlidersHorizontal className="h-4 w-4 text-slate-400" />
            <select
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value)}
              className="rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              <option value="risk">Sort: Highest Risk</option>
              <option value="recent">Sort: Most Recent Ping</option>
              <option value="name">Sort: Name (A–Z)</option>
            </select>

            <select
              value={zoneFilter}
              onChange={(e) => setZoneFilter(e.target.value)}
              className="hidden sm:block max-w-44 rounded-xl border border-slate-700/80 bg-slate-950/80 px-3 py-2 text-xs text-slate-200 focus:border-cyan-400 focus:outline-none"
            >
              {uniqueZones.map((z) => (
                <option key={z} value={z}>
                  {z === 'All' ? 'All Locations' : z}
                </option>
              ))}
            </select>
          </div>
        </div>
      </div>

      {/* Desktop Data Table */}
      <div className="glass-panel hidden md:block rounded-2xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="border-b border-slate-800/90 bg-slate-950/60 text-[11px] font-mono-tech uppercase tracking-wider text-slate-400">
                <th className="px-5 py-3.5">Tourist ID & Name</th>
                <th className="px-5 py-3.5">Current Location</th>
                <th className="px-5 py-3.5">Safety Status</th>
                <th className="px-5 py-3.5">Vitals & AI Risk</th>
                <th className="px-5 py-3.5">Last Update</th>
                <th className="px-5 py-3.5 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800/70 text-sm">
              {filteredTourists.map((t) => (
                <tr
                  key={t.id}
                  className="transition hover:bg-cyan-500/5"
                >
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3">
                      <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500/25 to-purple-500/25 border border-cyan-400/25 text-xs font-bold text-cyan-200">
                        {t.name
                          .split(' ')
                          .map((n) => n[0])
                          .join('')
                          .slice(0, 2)}
                      </div>
                      <div>
                        <p className="font-semibold text-white">{t.name}</p>
                        <p className="font-mono-tech text-xs text-cyan-300/80">
                          {t.id} • {t.nationality}
                        </p>
                      </div>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-1.5 text-slate-200">
                      <MapPin className="h-3.5 w-3.5 shrink-0 text-cyan-400" />
                      <span>{t.location}</span>
                    </div>
                    <p className="mt-0.5 font-mono-tech text-[11px] text-slate-500">
                      {t.lat}° N, {Math.abs(t.lng)}° W • {t.speed}
                    </p>
                  </td>
                  <td className="px-5 py-4">
                    <StatusBadge status={t.status} size="md" />
                  </td>
                  <td className="px-5 py-4">
                    <div className="flex items-center gap-3 text-xs">
                      <span className="inline-flex items-center gap-1 text-slate-300">
                        <HeartPulse className="h-3.5 w-3.5 text-rose-400" />
                        {t.heartRate} bpm
                      </span>
                      <span className="inline-flex items-center gap-1 text-slate-400">
                        <Battery className="h-3.5 w-3.5 text-emerald-400" />
                        {t.batteryLevel}%
                      </span>
                    </div>
                    <div className="mt-1.5 flex items-center gap-2">
                      <div className="h-1.5 w-24 overflow-hidden rounded-full bg-slate-800">
                        <div
                          className={`h-full rounded-full ${
                            t.aiRiskScore >= 75
                              ? 'bg-rose-500'
                              : t.aiRiskScore >= 45
                              ? 'bg-amber-400'
                              : 'bg-emerald-400'
                          }`}
                          style={{ width: `${t.aiRiskScore}%` }}
                        />
                      </div>
                      <span className="font-mono-tech text-[11px] text-slate-400">
                        Risk {t.aiRiskScore}%
                      </span>
                    </div>
                  </td>
                  <td className="px-5 py-4">
                    <span className="inline-flex items-center gap-1.5 font-mono-tech text-xs text-slate-300">
                      <span className="h-1.5 w-1.5 rounded-full bg-cyan-400 animate-pulse" />
                      {t.lastUpdateSec}s ago
                    </span>
                  </td>
                  <td className="px-5 py-4 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      <button
                        onClick={() => setActivePage('map', t.id)}
                        className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                      >
                        Locate
                      </button>
                      <button
                        onClick={() => setActivePage('profiles', t.id)}
                        className="rounded-lg border border-slate-700 bg-slate-900/70 px-2.5 py-1.5 text-xs font-medium text-slate-200 hover:border-purple-400/50 hover:text-purple-200 transition"
                      >
                        Profile
                      </button>
                      {t.status !== 'Emergency' && (
                        <button
                          onClick={() => {
                            triggerSOS({
                              touristId: t.id,
                              emergencyType: 'Operator Triggered SOS',
                              notes: `SOS triggered from AI Monitoring Dashboard for ${t.name}.`,
                            });
                          }}
                          className="rounded-lg border border-rose-500/40 bg-rose-500/15 px-2.5 py-1.5 text-xs font-semibold text-rose-300 hover:bg-rose-500/30 transition"
                        >
                          SOS
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        {filteredTourists.length === 0 && (
          <div className="p-10 text-center text-sm text-slate-400">
            No tourists match your current search or filter criteria.
          </div>
        )}
      </div>

      {/* Mobile Card View */}
      <div className="grid gap-3 md:hidden">
        {filteredTourists.map((t) => (
          <div key={t.id} className="glass-card rounded-2xl p-4 space-y-3">
            <div className="flex items-start justify-between gap-2">
              <div>
                <p className="font-semibold text-white">{t.name}</p>
                <p className="font-mono-tech text-xs text-cyan-300">
                  {t.id} • {t.nationality}
                </p>
              </div>
              <StatusBadge status={t.status} />
            </div>

            <div className="text-xs text-slate-300 flex items-center gap-1.5">
              <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
              {t.location}
            </div>

            <div className="flex items-center justify-between text-xs text-slate-400 pt-1 border-t border-slate-800">
              <span>HR: {t.heartRate} bpm • Risk: {t.aiRiskScore}%</span>
              <span className="font-mono-tech text-cyan-300">{t.lastUpdateSec}s ago</span>
            </div>

            <div className="flex gap-2">
              <button
                onClick={() => setActivePage('map', t.id)}
                className="flex-1 rounded-xl border border-slate-700 bg-slate-900 py-2 text-xs font-medium text-slate-200"
              >
                Track on Map
              </button>
              <button
                onClick={() => setActivePage('profiles', t.id)}
                className="flex-1 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2 text-xs font-medium text-cyan-200 flex items-center justify-center gap-1"
              >
                <UserCheck className="h-3.5 w-3.5" />
                Profile
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
