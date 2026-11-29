import React, { useMemo, useState } from 'react';
import {
  Crosshair,
  HeartPulse,
  Hospital,
  Layers,
  MapPin,
  Navigation,
  Shield,
  ShieldAlert,
  Siren,
  User,
  ZoomIn,
  ZoomOut,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

export function LiveTouristMap() {
  const {
    tourists,
    zones,
    pois,
    selectedTouristId,
    setSelectedTouristId,
    setActivePage,
    triggerSOS,
    updateTouristStatus,
  } = useSystem();

  const [zoom, setZoom] = useState(1);
  const [showZones, setShowZones] = useState(true);
  const [showPois, setShowPois] = useState(true);
  const [statusFilter, setStatusFilter] = useState('All');
  const [selectedPoi, setSelectedPoi] = useState(null);

  const selectedTourist = useMemo(
    () => tourists.find((t) => t.id === selectedTouristId) || tourists[0],
    [tourists, selectedTouristId]
  );

  const visibleTourists = useMemo(
    () =>
      tourists.filter((t) => statusFilter === 'All' || t.status === statusFilter),
    [tourists, statusFilter]
  );

  const markerColors = {
    Safe: {
      dot: 'bg-emerald-400 border-emerald-200 shadow-emerald-500/60',
      ring: 'bg-emerald-400/50',
    },
    Warning: {
      dot: 'bg-amber-400 border-amber-100 shadow-amber-500/60',
      ring: 'bg-amber-400/50',
    },
    Emergency: {
      dot: 'bg-rose-500 border-rose-200 shadow-rose-500/80',
      ring: 'bg-rose-500/70',
    },
  };

  return (
    <div className="mx-auto max-w-7xl space-y-5 px-4 py-6 sm:px-6">
      {/* Map Controls Header */}
      <div className="glass-panel rounded-2xl p-4 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <Navigation className="h-5 w-5 text-cyan-400" />
            Aurelia Bay Smart-City Geofence & Live Tourist Map
          </h2>
          <p className="mt-0.5 text-xs text-slate-400">
            Interactive telemetry grid displaying live GPS beacons, geofenced safe/restricted sectors, police precincts, and trauma hospitals.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['All', 'Safe', 'Warning', 'Emergency'].map((status) => (
            <button
              key={status}
              onClick={() => setStatusFilter(status)}
              className={`rounded-xl px-3 py-1.5 text-xs font-semibold border transition ${
                statusFilter === status
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              {status}
            </button>
          ))}

          <button
            onClick={() => setShowZones(!showZones)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              showZones
                ? 'border-purple-400/40 bg-purple-500/15 text-purple-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400'
            }`}
          >
            <Layers className="h-3.5 w-3.5" />
            Geofences
          </button>

          <button
            onClick={() => setShowPois(!showPois)}
            className={`inline-flex items-center gap-1.5 rounded-xl border px-3 py-1.5 text-xs font-medium transition ${
              showPois
                ? 'border-blue-400/40 bg-blue-500/15 text-blue-200'
                : 'border-slate-800 bg-slate-900/60 text-slate-400'
            }`}
          >
            <Hospital className="h-3.5 w-3.5" />
            Emergency POIs
          </button>
        </div>
      </div>

      {/* Main Map + Inspector Split */}
      <div className="grid gap-5 lg:grid-cols-12">
        {/* Interactive Simulated Map Canvas */}
        <div className="lg:col-span-8 glass-panel rounded-2xl p-3 sm:p-4 relative overflow-hidden">
          {/* Zoom Controls */}
          <div className="absolute right-6 top-6 z-20 flex flex-col gap-1.5 rounded-xl border border-slate-700/70 bg-slate-950/85 p-1.5 backdrop-blur-md">
            <button
              onClick={() => setZoom((z) => Math.min(1.5, Number((z + 0.15).toFixed(2))))}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-200 transition"
              title="Zoom in"
            >
              <ZoomIn className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom((z) => Math.max(0.85, Number((z - 0.15).toFixed(2))))}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-200 transition"
              title="Zoom out"
            >
              <ZoomOut className="h-4 w-4" />
            </button>
            <button
              onClick={() => setZoom(1)}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-cyan-500/20 hover:text-cyan-200 transition"
              title="Reset view"
            >
              <Crosshair className="h-4 w-4" />
            </button>
          </div>

          {/* Interactive Viewport */}
          <div className="relative h-[470px] sm:h-[540px] w-full overflow-hidden rounded-xl border border-cyan-500/20 bg-[#040916]">
            <div
              className="relative h-full w-full transition-transform duration-300 ease-out origin-center"
              style={{ transform: `scale(${zoom})` }}
            >
              {/* Stylized Vector City / Coastline Topography */}
              <svg
                viewBox="0 0 1000 650"
                className="absolute inset-0 h-full w-full"
                preserveAspectRatio="none"
              >
                <defs>
                  <linearGradient id="oceanGrad" x1="0" y1="0" x2="1" y2="1">
                    <stop offset="0%" stopColor="#041229" />
                    <stop offset="100%" stopColor="#061d3a" />
                  </linearGradient>
                  <linearGradient id="landGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="0%" stopColor="#091124" />
                    <stop offset="100%" stopColor="#0b152c" />
                  </linearGradient>
                </defs>

                {/* Base Land */}
                <rect width="1000" height="650" fill="url(#landGrad)" />

                {/* Bay / Ocean Water on East & South */}
                <path
                  d="M 80 650 C 160 560, 320 580, 480 540 C 660 495, 760 550, 860 420 C 920 340, 930 160, 1000 90 L 1000 650 Z"
                  fill="url(#oceanGrad)"
                  opacity="0.9"
                />
                {/* Shoreline Glow */}
                <path
                  d="M 80 650 C 160 560, 320 580, 480 540 C 660 495, 760 550, 860 420 C 920 340, 930 160, 1000 90"
                  fill="none"
                  stroke="#06b6d4"
                  strokeOpacity="0.35"
                  strokeWidth="3"
                />

                {/* Urban Road Arteries */}
                <g stroke="#1e293b" strokeWidth="2" opacity="0.85">
                  <line x1="0" y1="180" x2="880" y2="180" />
                  <line x1="0" y1="300" x2="840" y2="300" />
                  <line x1="0" y1="430" x2="780" y2="430" />
                  <line x1="220" y1="0" x2="220" y2="560" />
                  <line x1="440" y1="0" x2="440" y2="550" />
                  <line x1="650" y1="0" x2="650" y2="500" />
                </g>

                {/* Coastal Highway */}
                <path
                  d="M 110 590 Q 380 480 790 360"
                  fill="none"
                  stroke="#38bdf8"
                  strokeOpacity="0.22"
                  strokeWidth="4"
                  strokeDasharray="10 8"
                />
              </svg>

              {/* Subtle Radar Grid Overlay */}
              <div className="pointer-events-none absolute inset-0 grid-bg opacity-65" />

              {/* Geofenced Zones */}
              {showZones &&
                zones.map((zone) => {
                  const isRestricted = zone.type === 'restricted';
                  return (
                    <div
                      key={zone.id}
                      style={{
                        left: `${zone.x}%`,
                        top: `${zone.y}%`,
                        width: `${zone.width}%`,
                        height: `${zone.height}%`,
                      }}
                      className={`absolute rounded-2xl border-2 border-dashed p-2 transition ${
                        isRestricted
                          ? 'border-rose-500/65 bg-rose-500/12 shadow-[inset_0_0_24px_rgba(244,63,94,0.16)]'
                          : 'border-emerald-400/45 bg-emerald-500/8 shadow-[inset_0_0_20px_rgba(16,185,129,0.08)]'
                      }`}
                    >
                      <span
                        className={`inline-flex items-center gap-1 rounded-md px-1.5 py-0.5 text-[9px] sm:text-[10px] font-mono-tech uppercase tracking-wide ${
                          isRestricted
                            ? 'bg-rose-950/90 text-rose-300 border border-rose-500/40'
                            : 'bg-emerald-950/85 text-emerald-300 border border-emerald-500/30'
                        }`}
                      >
                        {isRestricted ? 'Restricted' : 'Safe Zone'} • {zone.name.split(' ')[0]} {zone.name.split(' ')[1]}
                      </span>
                    </div>
                  );
                })}

              {/* Emergency POIs: Police Stations, Hospitals, Rescue Hubs */}
              {showPois &&
                pois.map((poi) => {
                  const isHospital = poi.type === 'hospital';
                  const isPolice = poi.type === 'police';
                  return (
                    <button
                      key={poi.id}
                      onClick={() => setSelectedPoi(poi)}
                      style={{ left: `${poi.x}%`, top: `${poi.y}%` }}
                      className="group absolute -translate-x-1/2 -translate-y-1/2 z-10 flex flex-col items-center"
                      title={poi.name}
                    >
                      <span
                        className={`flex h-7 w-7 items-center justify-center rounded-lg border shadow-lg transition group-hover:scale-110 ${
                          isHospital
                            ? 'border-cyan-300/60 bg-cyan-950/90 text-cyan-300'
                            : isPolice
                            ? 'border-blue-300/60 bg-blue-950/90 text-blue-300'
                            : 'border-purple-300/60 bg-purple-950/90 text-purple-300'
                        }`}
                      >
                        {isHospital ? (
                          <Hospital className="h-3.5 w-3.5" />
                        ) : isPolice ? (
                          <Shield className="h-3.5 w-3.5" />
                        ) : (
                          <Siren className="h-3.5 w-3.5" />
                        )}
                      </span>
                    </button>
                  );
                })}

              {/* Tourist Markers (Green = Safe, Yellow = Warning, Red = Emergency) */}
              {visibleTourists.map((t) => {
                const color = markerColors[t.status] || markerColors.Safe;
                const isSelected = selectedTourist?.id === t.id && !selectedPoi;

                return (
                  <button
                    key={t.id}
                    onClick={() => {
                      setSelectedPoi(null);
                      setSelectedTouristId(t.id);
                    }}
                    style={{ left: `${t.x}%`, top: `${t.y}%` }}
                    className={`group absolute -translate-x-1/2 -translate-y-1/2 z-20 flex flex-col items-center transition-all duration-700 ${
                      isSelected ? 'scale-125 z-30' : 'hover:scale-115'
                    }`}
                  >
                    <span className="relative flex h-4 w-4 items-center justify-center">
                      {(t.status === 'Emergency' || t.status === 'Warning' || isSelected) && (
                        <span
                          className={`absolute inline-flex h-full w-full rounded-full animate-pulse-ring ${color.ring}`}
                        />
                      )}
                      <span
                        className={`relative inline-flex h-3.5 w-3.5 rounded-full border-2 shadow-lg ${color.dot} ${
                          isSelected ? 'ring-2 ring-white/80' : ''
                        }`}
                      />
                    </span>
                    <span
                      className={`mt-1 whitespace-nowrap rounded-md px-1.5 py-0.5 text-[10px] font-medium backdrop-blur-md transition ${
                        isSelected
                          ? 'bg-slate-950/95 text-white border border-cyan-400/60 shadow-lg'
                          : 'bg-slate-950/75 text-slate-300 opacity-0 group-hover:opacity-100 border border-slate-700/70'
                      }`}
                    >
                      {t.name.split(' ')[0]} ({t.id})
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Map Legend Overlay */}
            <div className="absolute bottom-3 left-3 z-20 flex flex-wrap items-center gap-3 rounded-xl border border-slate-800/90 bg-slate-950/85 px-3.5 py-2 text-[11px] backdrop-blur-md">
              <span className="flex items-center gap-1.5 text-emerald-300">
                <span className="h-2.5 w-2.5 rounded-full bg-emerald-400" /> Safe
              </span>
              <span className="flex items-center gap-1.5 text-amber-300">
                <span className="h-2.5 w-2.5 rounded-full bg-amber-400" /> Warning
              </span>
              <span className="flex items-center gap-1.5 text-rose-300">
                <span className="h-2.5 w-2.5 rounded-full bg-rose-500" /> Emergency
              </span>
              <span className="text-slate-600">|</span>
              <span className="flex items-center gap-1 text-cyan-300">
                <Hospital className="h-3 w-3" /> Hospital
              </span>
              <span className="flex items-center gap-1 text-blue-300">
                <Shield className="h-3 w-3" /> Police
              </span>
              <span className="flex items-center gap-1 text-purple-300">
                <Siren className="h-3 w-3" /> Rescue
              </span>
            </div>
          </div>
        </div>

        {/* Selected Tourist / POI Details Panel */}
        <div className="lg:col-span-4 space-y-4">
          {selectedPoi ? (
            <div className="glass-panel rounded-2xl p-5 space-y-4">
              <div className="flex items-start justify-between">
                <div>
                  <span className="text-[11px] font-mono-tech uppercase tracking-wider text-cyan-400">
                    Emergency Infrastructure POI
                  </span>
                  <h3 className="mt-1 font-display text-lg font-bold text-white">
                    {selectedPoi.name}
                  </h3>
                </div>
                <button
                  onClick={() => setSelectedPoi(null)}
                  className="text-xs text-slate-400 hover:text-white"
                >
                  Clear
                </button>
              </div>
              <div className="space-y-2 rounded-xl border border-slate-800 bg-slate-900/60 p-3.5 text-xs text-slate-300">
                <p>
                  <span className="text-slate-400">Type:</span>{' '}
                  <span className="capitalize font-medium text-white">{selectedPoi.type} Hub</span>
                </p>
                <p>
                  <span className="text-slate-400">Address:</span> {selectedPoi.address}
                </p>
                <p>
                  <span className="text-slate-400">Direct Line:</span>{' '}
                  <span className="font-mono-tech text-cyan-300">{selectedPoi.phone}</span>
                </p>
                <p>
                  <span className="text-slate-400">Readiness:</span>{' '}
                  <span className="text-emerald-300 font-medium">{selectedPoi.capacity}</span>
                </p>
              </div>
              <button
                onClick={() => setSelectedPoi(null)}
                className="w-full rounded-xl border border-cyan-500/35 bg-cyan-500/15 py-2.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition"
              >
                Return to Tourist Inspector
              </button>
            </div>
          ) : (
            selectedTourist && (
              <div className="glass-panel rounded-2xl p-5 space-y-4">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <span className="text-[11px] font-mono-tech uppercase tracking-wider text-cyan-400">
                      Selected Beacon • {selectedTourist.id}
                    </span>
                    <h3 className="mt-1 font-display text-xl font-bold text-white">
                      {selectedTourist.name}
                    </h3>
                    <p className="text-xs text-slate-400">
                      {selectedTourist.nationality} • {selectedTourist.deviceType}
                    </p>
                  </div>
                  <StatusBadge status={selectedTourist.status} size="md" pulse />
                </div>

                <div className="space-y-2.5 rounded-xl border border-slate-800/90 bg-slate-900/60 p-3.5 text-xs">
                  <div className="flex items-start gap-2 text-slate-200">
                    <MapPin className="h-4 w-4 text-cyan-400 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">{selectedTourist.location}</p>
                      <p className="font-mono-tech text-[11px] text-slate-400">
                        GPS: {selectedTourist.lat}° N, {Math.abs(selectedTourist.lng)}° W
                      </p>
                    </div>
                  </div>
                  <div className="grid grid-cols-3 gap-2 pt-2 border-t border-slate-800">
                    <div>
                      <p className="text-[10px] text-slate-400">Heart Rate</p>
                      <p className="mt-0.5 flex items-center gap-1 font-semibold text-rose-300">
                        <HeartPulse className="h-3.5 w-3.5" />
                        {selectedTourist.heartRate} bpm
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">AI Risk</p>
                      <p className="mt-0.5 font-semibold text-cyan-300">
                        {selectedTourist.aiRiskScore}%
                      </p>
                    </div>
                    <div>
                      <p className="text-[10px] text-slate-400">Last Ping</p>
                      <p className="mt-0.5 font-mono-tech text-emerald-300">
                        {selectedTourist.lastUpdateSec}s
                      </p>
                    </div>
                  </div>
                </div>

                <div className="rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs">
                  <p className="text-slate-400">Emergency Contact</p>
                  <p className="mt-0.5 font-medium text-white">
                    {selectedTourist.emergencyContact.name} ({selectedTourist.emergencyContact.relation})
                  </p>
                  <p className="font-mono-tech text-cyan-300">
                    {selectedTourist.emergencyContact.phone}
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-2.5">
                  <button
                    onClick={() => setActivePage('profiles', selectedTourist.id)}
                    className="flex items-center justify-center gap-1.5 rounded-xl border border-slate-700 bg-slate-900 py-2.5 text-xs font-semibold text-slate-200 hover:border-cyan-400/50 hover:text-cyan-200 transition"
                  >
                    <User className="h-3.5 w-3.5" />
                    Full Profile
                  </button>

                  {selectedTourist.status !== 'Safe' ? (
                    <button
                      onClick={() => updateTouristStatus(selectedTourist.id, 'Safe')}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-emerald-500/40 bg-emerald-500/15 py-2.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/25 transition"
                    >
                      Mark Safe
                    </button>
                  ) : (
                    <button
                      onClick={() => {
                        triggerSOS({
                          touristId: selectedTourist.id,
                          emergencyType: 'Map Beacon SOS',
                          notes: `Triggered from Live Map for ${selectedTourist.name}.`,
                        });
                      }}
                      className="flex items-center justify-center gap-1.5 rounded-xl border border-rose-500/45 bg-rose-500/15 py-2.5 text-xs font-semibold text-rose-200 hover:bg-rose-500/30 transition"
                    >
                      <ShieldAlert className="h-3.5 w-3.5" />
                      Trigger SOS
                    </button>
                  )}
                </div>
              </div>
            )
          )}

          {/* Zone Occupancy Mini List */}
          <div className="glass-card rounded-2xl p-4 space-y-3">
            <h4 className="text-xs font-mono-tech uppercase tracking-wider text-slate-400">
              Geofenced Zone Status
            </h4>
            <div className="space-y-2 max-h-56 overflow-y-auto pr-1">
              {zones.map((z) => (
                <div
                  key={z.id}
                  className="rounded-xl border border-slate-800/80 bg-slate-900/50 p-2.5 text-xs"
                >
                  <div className="flex items-center justify-between gap-2">
                    <span className="font-medium text-slate-200 truncate">{z.name}</span>
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        z.type === 'restricted'
                          ? 'bg-rose-500/20 text-rose-300'
                          : 'bg-emerald-500/15 text-emerald-300'
                      }`}
                    >
                      {z.type === 'restricted' ? 'Restricted' : 'Safe'}
                    </span>
                  </div>
                  <p className="mt-1 text-[11px] text-slate-400">
                    Active beacons: <span className="text-white font-semibold">{z.currentCrowd}</span>
                  </p>
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
