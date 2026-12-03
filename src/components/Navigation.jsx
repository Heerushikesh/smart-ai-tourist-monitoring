import React, { useState } from 'react';
import {
  Activity,
  BarChart3,
  BellRing,
  Compass,
  Info,
  MapPinned,
  Menu,
  Pause,
  Play,
  RotateCcw,
  Shield,
  ShieldAlert,
  Siren,
  Users,
  X,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';

const NAV_ITEMS = [
  { id: 'landing', label: 'Overview', icon: Compass },
  { id: 'dashboard', label: 'AI Monitoring', icon: Activity },
  { id: 'map', label: 'Live Tourist Map', icon: MapPinned },
  { id: 'alerts', label: 'AI Safety & Alerts', icon: BellRing },
  { id: 'profiles', label: 'Tourist Profiles', icon: Users },
  { id: 'emergency', label: 'Emergency Center', icon: Siren },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3 },
  { id: 'about', label: 'About Project', icon: Info },
];

export function AppShell({ children }) {
  const {
    activePage,
    setActivePage,
    stats,
    backendConnected,
    liveMonitoring,
    setLiveMonitoring,
    lastSyncTime,
    resetDemoData,
  } = useSystem();
  const [mobileOpen, setMobileOpen] = useState(false);

  const isLanding = activePage === 'landing';

  const handleNav = (id) => {
    setActivePage(id);
    setMobileOpen(false);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#050814] text-slate-100">
      {/* Desktop Sidebar (hidden on landing page for full-bleed hero experience, shown on all dashboard views) */}
      {!isLanding && (
        <aside className="hidden lg:flex lg:w-68 lg:flex-col lg:fixed lg:inset-y-0 z-30 border-r border-cyan-500/15 bg-[#070b1a]/95 backdrop-blur-2xl">
          <div className="flex items-center gap-3 px-5 py-5 border-b border-slate-800/80">
            <button
              onClick={() => handleNav('landing')}
              className="flex items-center gap-3 text-left group"
            >
              <div className="relative flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 shadow-lg shadow-cyan-500/20">
                <Shield className="h-5 w-5 text-white" />
                <span className="absolute -right-0.5 -top-0.5 h-2.5 w-2.5 rounded-full bg-emerald-400 ring-2 ring-[#070b1a]" />
              </div>
              <div>
                <p className="font-display text-sm font-bold tracking-tight text-white group-hover:text-cyan-300 transition">
                  AegisTour AI
                </p>
                <p className="text-[10px] font-mono-tech uppercase tracking-widest text-cyan-400/80">
                  Safety Command
                </p>
              </div>
            </button>
          </div>

          <nav className="flex-1 space-y-1 px-3 py-4 overflow-y-auto">
            {NAV_ITEMS.map((item) => {
              const Icon = item.icon;
              const active = activePage === item.id;
              const badge =
                item.id === 'alerts' && stats.activeAlertsCount > 0
                  ? stats.activeAlertsCount
                  : item.id === 'emergency' && stats.activeIncidentsCount > 0
                  ? stats.activeIncidentsCount
                  : null;

              return (
                <button
                  key={item.id}
                  onClick={() => handleNav(item.id)}
                  className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition-all ${
                    active
                      ? 'bg-gradient-to-r from-cyan-500/20 via-blue-500/15 to-purple-500/15 text-cyan-200 border border-cyan-400/30 shadow-md shadow-cyan-500/10'
                      : 'text-slate-400 hover:text-slate-100 hover:bg-white/5 border border-transparent'
                  }`}
                >
                  <span className="flex items-center gap-3">
                    <Icon
                      className={`h-4 w-4 ${
                        active ? 'text-cyan-300' : 'text-slate-400'
                      }`}
                    />
                    {item.label}
                  </span>
                  {badge !== null && (
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-bold ${
                        item.id === 'emergency'
                          ? 'bg-rose-500/25 text-rose-300 border border-rose-400/35'
                          : 'bg-amber-500/20 text-amber-300 border border-amber-400/30'
                      }`}
                    >
                      {badge}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          {/* Live AI Telemetry Box in Sidebar */}
          <div className="m-3 rounded-2xl border border-cyan-500/20 bg-gradient-to-br from-slate-900/90 to-slate-950/90 p-4">
            <div className="flex items-center justify-between">
              <span className="flex items-center gap-2 text-xs font-medium text-slate-200">
                <span
                  className={`h-2 w-2 rounded-full ${
                    liveMonitoring ? 'bg-emerald-400 animate-pulse' : 'bg-slate-500'
                  }`}
                />
                {liveMonitoring ? 'AI Stream Active' : 'Stream Paused'}
              </span>
              <button
                onClick={() => setLiveMonitoring(!liveMonitoring)}
                className="rounded-lg bg-white/5 p-1.5 text-cyan-300 hover:bg-cyan-500/20 transition"
                title={liveMonitoring ? 'Pause live simulation' : 'Resume live simulation'}
              >
                {liveMonitoring ? (
                  <Pause className="h-3.5 w-3.5" />
                ) : (
                  <Play className="h-3.5 w-3.5" />
                )}
              </button>
            </div>
            <p className="mt-2 text-[11px] text-slate-400">
              Sync: <span className="font-mono-tech text-cyan-300">{lastSyncTime.toLocaleTimeString()}</span>
            </p>
            <div className="mt-2 flex items-center gap-1.5 text-[11px]">
              <span
                className={`h-1.5 w-1.5 rounded-full ${
                  backendConnected ? 'bg-emerald-400' : 'bg-amber-400'
                }`}
              />
              <span className={backendConnected ? 'text-emerald-300' : 'text-amber-300'}>
                {backendConnected ? 'SQLite API Connected' : 'Offline Local Mode'}
              </span>
            </div>
            <button
              onClick={resetDemoData}
              className="mt-3 flex w-full items-center justify-center gap-1.5 rounded-lg border border-slate-700/70 bg-slate-800/60 px-3 py-1.5 text-xs font-medium text-slate-300 transition hover:border-cyan-500/40 hover:text-white"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Reset Demo Data
            </button>
          </div>
        </aside>
      )}

      {/* Main Column */}
      <div className={`flex-1 flex flex-col min-w-0 ${!isLanding ? 'lg:pl-68' : ''}`}>
        {/* Top Command Header */}
        <header className="sticky top-0 z-20 border-b border-slate-800/70 bg-[#050814]/85 backdrop-blur-xl">
          <div className="mx-auto flex max-w-7xl items-center justify-between gap-3 px-4 py-3 sm:px-6">
            <div className="flex items-center gap-3">
              <button
                onClick={() => setMobileOpen(true)}
                className={`rounded-xl border border-slate-800 bg-slate-900/70 p-2 text-slate-300 hover:text-white ${
                  isLanding ? 'lg:hidden' : 'lg:hidden'
                }`}
                aria-label="Open menu"
              >
                <Menu className="h-5 w-5" />
              </button>

              {isLanding ? (
                <div className="flex items-center gap-3">
                  <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 via-blue-600 to-purple-600 shadow-md shadow-cyan-500/20">
                    <Shield className="h-5 w-5 text-white" />
                  </div>
                  <div>
                    <span className="font-display text-sm sm:text-base font-bold text-white">
                      Smart AI Tourist Monitoring
                    </span>
                    <span className="hidden sm:inline-block ml-2 rounded-full border border-cyan-400/30 bg-cyan-500/10 px-2 py-0.5 text-[10px] font-mono-tech uppercase text-cyan-300">
                      v2.4 Command
                    </span>
                  </div>
                </div>
              ) : (
                <div className="flex items-center gap-2.5">
                  <h1 className="font-display text-base sm:text-lg font-semibold text-white">
                    {NAV_ITEMS.find((n) => n.id === activePage)?.label}
                  </h1>
                  <span className="hidden sm:inline-flex items-center gap-1.5 rounded-full border border-emerald-500/30 bg-emerald-500/10 px-2.5 py-0.5 text-[11px] font-medium text-emerald-300">
                    <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                    {stats.totalMonitored.toLocaleString()} Active Beacons
                  </span>
                </div>
              )}
            </div>

            {/* Landing horizontal nav */}
            {isLanding && (
              <nav className="hidden xl:flex items-center gap-1">
                {NAV_ITEMS.slice(1).map((item) => (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className="rounded-lg px-3 py-1.5 text-xs font-medium text-slate-300 hover:bg-white/5 hover:text-cyan-300 transition"
                  >
                    {item.label}
                  </button>
                ))}
              </nav>
            )}

            <div className="flex items-center gap-2.5">
              <button
                onClick={() => handleNav('alerts')}
                className="relative flex items-center gap-1.5 rounded-xl border border-slate-800 bg-slate-900/80 px-3 py-2 text-xs font-medium text-slate-200 transition hover:border-amber-400/40 hover:text-amber-200"
              >
                <BellRing className="h-4 w-4 text-amber-400" />
                <span className="hidden sm:inline">Alerts</span>
                {stats.activeAlertsCount > 0 && (
                  <span className="rounded-full bg-amber-500/25 px-1.5 py-0.5 text-[10px] font-bold text-amber-300">
                    {stats.activeAlertsCount}
                  </span>
                )}
              </button>

              <button
                onClick={() => handleNav('emergency')}
                className="flex items-center gap-1.5 rounded-xl border border-rose-500/40 bg-gradient-to-r from-rose-600/80 to-red-600/80 px-3.5 py-2 text-xs font-semibold text-white shadow-lg shadow-rose-500/20 transition hover:from-rose-500 hover:to-red-500"
              >
                <ShieldAlert className="h-4 w-4" />
                <span>SOS Center</span>
                {stats.activeIncidentsCount > 0 && (
                  <span className="rounded-full bg-white/20 px-1.5 py-0.5 text-[10px] font-bold">
                    {stats.activeIncidentsCount}
                  </span>
                )}
              </button>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <main className="flex-1">{children}</main>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 lg:hidden">
          <div
            className="fixed inset-0 bg-black/70 backdrop-blur-sm"
            onClick={() => setMobileOpen(false)}
          />
          <div className="fixed inset-y-0 left-0 w-72 border-r border-cyan-500/20 bg-[#070b1a] p-4 flex flex-col">
            <div className="flex items-center justify-between pb-4 border-b border-slate-800">
              <div className="flex items-center gap-2.5">
                <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-purple-600">
                  <Shield className="h-5 w-5 text-white" />
                </div>
                <span className="font-display text-sm font-bold text-white">
                  AegisTour AI
                </span>
              </div>
              <button
                onClick={() => setMobileOpen(false)}
                className="rounded-lg p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <nav className="mt-4 flex-1 space-y-1 overflow-y-auto">
              {NAV_ITEMS.map((item) => {
                const Icon = item.icon;
                const active = activePage === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`w-full flex items-center justify-between rounded-xl px-3.5 py-2.5 text-sm font-medium transition ${
                      active
                        ? 'bg-cyan-500/20 text-cyan-200 border border-cyan-400/30'
                        : 'text-slate-300 hover:bg-white/5'
                    }`}
                  >
                    <span className="flex items-center gap-3">
                      <Icon className="h-4 w-4 text-cyan-400" />
                      {item.label}
                    </span>
                  </button>
                );
              })}
            </nav>

            <div className="pt-4 border-t border-slate-800 flex items-center justify-between gap-2">
              <button
                onClick={() => setLiveMonitoring(!liveMonitoring)}
                className="flex-1 flex items-center justify-center gap-1.5 rounded-xl border border-cyan-500/30 bg-cyan-500/10 py-2 text-xs font-medium text-cyan-200"
              >
                {liveMonitoring ? <Pause className="h-3.5 w-3.5" /> : <Play className="h-3.5 w-3.5" />}
                {liveMonitoring ? 'Pause Feed' : 'Resume Feed'}
              </button>
              <button
                onClick={resetDemoData}
                className="rounded-xl border border-slate-700 bg-slate-800 p-2 text-slate-300"
                title="Reset Demo Data"
              >
                <RotateCcw className="h-4 w-4" />
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
