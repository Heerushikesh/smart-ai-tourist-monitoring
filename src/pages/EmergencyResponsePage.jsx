import React, { useState } from 'react';
import {
  Ambulance,
  CheckCircle2,
  Clock,
  MapPin,
  PhoneCall,
  Radio,
  ShieldAlert,
  Siren,
  Users,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

const RESPONSE_STAGES = [
  'Alert Received',
  'Team Assigned',
  'Responding',
  'Resolved',
];

export function EmergencyResponsePage() {
  const {
    tourists,
    incidents,
    responders,
    triggerSOS,
    assignResponder,
    advanceIncidentStatus,
    addToast,
  } = useSystem();

  const [selectedTouristId, setSelectedTouristId] = useState(
    tourists[0]?.id || 'TR-8401'
  );
  const [emergencyType, setEmergencyType] = useState('Medical Emergency');
  const [notes, setNotes] = useState('');
  const [selectedIncidentForDispatch, setSelectedIncidentForDispatch] = useState(
    incidents.find((i) => i.stage !== 'Resolved')?.id || incidents[0]?.id || null
  );

  const sosPresets = [
    'Medical Emergency',
    'Security Threat',
    'Lost / Stranded Tourist',
    'Restricted Zone Hazard',
  ];

  const handleTriggerSOS = (presetType = null) => {
    const typeToUse = presetType || emergencyType;
    const created = triggerSOS({
      touristId: selectedTouristId,
      emergencyType: typeToUse,
      notes:
        notes.trim() ||
        `Simulated ${typeToUse} SOS activated via Emergency Response Center.`,
    });
    setSelectedIncidentForDispatch(created.id);
    setNotes('');
  };

  const activeIncidents = incidents.filter((i) => i.stage !== 'Resolved');
  const resolvedIncidents = incidents.filter((i) => i.stage === 'Resolved');

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Emergency SOS Command Trigger Panel */}
      <div className="glass-panel rounded-2xl border-rose-500/35 p-5 sm:p-6 glow-danger">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-4 border-b border-slate-800/80 pb-4">
          <div className="flex items-center gap-3.5">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-gradient-to-br from-rose-500 to-red-600 shadow-lg shadow-rose-500/30">
              <Siren className="h-6 w-6 text-white animate-pulse" />
            </div>
            <div>
              <h2 className="font-display text-xl font-bold text-white">
                Emergency SOS Command & Dispatch Center
              </h2>
              <p className="text-xs sm:text-sm text-slate-300">
                Simulate emergency SOS alerts, dispatch nearby medical/police/rescue squads, and track live response stages.
              </p>
            </div>
          </div>

          <div className="flex items-center gap-2">
            <span className="rounded-full border border-rose-400/40 bg-rose-500/15 px-3 py-1 text-xs font-semibold text-rose-200">
              {activeIncidents.length} Active SOS
            </span>
            <span className="rounded-full border border-emerald-400/35 bg-emerald-500/15 px-3 py-1 text-xs font-semibold text-emerald-200">
              {responders.filter((r) => r.status === 'Available').length} Units Ready
            </span>
          </div>
        </div>

        {/* Simulated SOS Trigger Controls */}
        <div className="mt-4 grid gap-4 lg:grid-cols-12">
          <div className="lg:col-span-4">
            <label className="text-xs font-medium text-slate-300">
              Select Tourist Beacon
            </label>
            <select
              value={selectedTouristId}
              onChange={(e) => setSelectedTouristId(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-rose-400 focus:outline-none"
            >
              {tourists.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.id} — {t.name} ({t.location.split('(')[0].trim()})
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4">
            <label className="text-xs font-medium text-slate-300">
              Emergency Classification
            </label>
            <select
              value={emergencyType}
              onChange={(e) => setEmergencyType(e.target.value)}
              className="mt-1.5 w-full rounded-xl border border-slate-700 bg-slate-950/90 px-3.5 py-2.5 text-sm text-white focus:border-rose-400 focus:outline-none"
            >
              {sosPresets.map((p) => (
                <option key={p} value={p}>
                  {p}
                </option>
              ))}
            </select>
          </div>

          <div className="lg:col-span-4 flex flex-col justify-end">
            <button
              onClick={() => handleTriggerSOS()}
              className="flex w-full items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-rose-600 via-red-600 to-orange-600 px-5 py-2.5 text-sm font-bold text-white shadow-lg shadow-rose-500/30 transition hover:scale-[1.01] hover:from-rose-500 hover:to-red-500"
            >
              <ShieldAlert className="h-4 w-4" />
              Trigger Simulated SOS Alert
            </button>
          </div>
        </div>

        {/* One-Click Scenario SOS Buttons */}
        <div className="mt-4 flex flex-wrap items-center gap-2">
          <span className="text-xs text-slate-400 mr-1">Quick SOS Presets:</span>
          {sosPresets.map((preset) => (
            <button
              key={preset}
              onClick={() => handleTriggerSOS(preset)}
              className="rounded-lg border border-rose-500/30 bg-rose-500/10 px-3 py-1.5 text-xs font-medium text-rose-200 hover:bg-rose-500/25 transition"
            >
              + {preset}
            </button>
          ))}
        </div>
      </div>

      {/* Main Split: Active Incidents & Nearby Responders */}
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Incidents List */}
        <div className="lg:col-span-7 space-y-4">
          <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
            <Radio className="h-4 w-4 text-rose-400 animate-pulse" />
            Active Emergency Incidents ({activeIncidents.length})
          </h3>

          {activeIncidents.map((inc) => {
            const stageIdx = RESPONSE_STAGES.indexOf(inc.stage);
            const isFocused = selectedIncidentForDispatch === inc.id;

            return (
              <div
                key={inc.id}
                onClick={() => setSelectedIncidentForDispatch(inc.id)}
                className={`glass-card cursor-pointer rounded-2xl p-5 space-y-4 transition ${
                  isFocused
                    ? 'border-cyan-400/60 ring-1 ring-cyan-400/25'
                    : 'border-rose-500/25'
                }`}
              >
                <div className="flex flex-wrap items-start justify-between gap-2">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="font-mono-tech text-xs font-bold text-rose-300">
                        {inc.id}
                      </span>
                      <StatusBadge status={inc.severity} pulse />
                      <span className="text-xs text-slate-400 flex items-center gap-1">
                        <Clock className="h-3 w-3" /> {inc.createdAt}
                      </span>
                    </div>
                    <h4 className="mt-1 font-display text-lg font-bold text-white">
                      {inc.emergencyType} — {inc.touristName}{' '}
                      <span className="font-mono-tech text-xs font-normal text-slate-400">
                        ({inc.touristId})
                      </span>
                    </h4>
                  </div>

                  <span className="rounded-lg border border-cyan-500/30 bg-cyan-500/10 px-2.5 py-1 text-xs font-semibold text-cyan-200">
                    {inc.stage}
                  </span>
                </div>

                <div className="space-y-1.5 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3.5 text-xs">
                  <p className="flex items-start gap-2 text-slate-200">
                    <MapPin className="h-3.5 w-3.5 text-cyan-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-400">Location:</strong> {inc.location}
                    </span>
                  </p>
                  <p className="flex items-start gap-2 text-slate-200">
                    <PhoneCall className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                    <span>
                      <strong className="text-slate-400">Emergency Contact:</strong>{' '}
                      {inc.emergencyContact}
                    </span>
                  </p>
                  <p className="text-slate-400 pt-1">{inc.notes}</p>
                </div>

                {/* 4-Stage Response Status Tracker */}
                <div className="pt-1">
                  <p className="text-[11px] font-mono-tech uppercase tracking-wider text-slate-400 mb-2.5">
                    Response Progress
                  </p>
                  <div className="grid grid-cols-4 gap-2">
                    {RESPONSE_STAGES.map((stage, idx) => {
                      const completed = idx <= stageIdx;
                      const current = idx === stageIdx;
                      return (
                        <div key={stage} className="space-y-1.5">
                          <div
                            className={`h-1.5 rounded-full transition-all ${
                              completed
                                ? current
                                  ? 'bg-gradient-to-r from-cyan-400 to-purple-400'
                                  : 'bg-emerald-400'
                                : 'bg-slate-800'
                            }`}
                          />
                          <p
                            className={`text-[10px] sm:text-[11px] font-medium leading-tight ${
                              completed ? 'text-white' : 'text-slate-500'
                            }`}
                          >
                            {stage}
                          </p>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Action Footer */}
                <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-slate-800">
                  <div className="text-xs text-slate-300">
                    {inc.assignedResponderName ? (
                      <span>
                        Assigned Unit:{' '}
                        <strong className="text-purple-300">
                          {inc.assignedResponderName}
                        </strong>
                      </span>
                    ) : (
                      <span className="text-amber-300">
                        Awaiting responder assignment → select a unit on the right
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        addToast({
                          title: 'Emergency Contact Notified',
                          message: `Automated SMS & voice status sent to ${inc.emergencyContact.split('•')[0]}.`,
                          type: 'info',
                        });
                      }}
                      className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-200 hover:border-cyan-400/50"
                    >
                      Notify Family
                    </button>

                    {inc.stage === 'Alert Received' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          advanceIncidentStatus(inc.id, 'Team Assigned');
                        }}
                        className="rounded-xl border border-purple-500/45 bg-purple-500/20 px-3 py-1.5 text-xs font-semibold text-purple-200 hover:bg-purple-500/35"
                      >
                        Auto-Assign Nearest
                      </button>
                    )}

                    {inc.stage === 'Team Assigned' && (
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          advanceIncidentStatus(inc.id, 'Responding');
                        }}
                        className="rounded-xl border border-cyan-500/45 bg-cyan-500/20 px-3 py-1.5 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/35"
                      >
                        Mark Responding
                      </button>
                    )}

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        advanceIncidentStatus(inc.id, 'Resolved');
                      }}
                      className="inline-flex items-center gap-1 rounded-xl border border-emerald-500/45 bg-emerald-500/20 px-3 py-1.5 text-xs font-semibold text-emerald-200 hover:bg-emerald-500/35"
                    >
                      <CheckCircle2 className="h-3.5 w-3.5" />
                      Mark Resolved
                    </button>
                  </div>
                </div>
              </div>
            );
          })}

          {activeIncidents.length === 0 && (
            <div className="glass-card rounded-2xl p-8 text-center text-sm text-slate-400">
              All emergency incidents are currently resolved. Use the SOS simulator above to test dispatch workflows.
            </div>
          )}

          {resolvedIncidents.length > 0 && (
            <div className="space-y-2 pt-2">
              <h4 className="text-xs font-mono-tech uppercase tracking-wider text-slate-400">
                Recently Resolved Incidents ({resolvedIncidents.length})
              </h4>
              {resolvedIncidents.map((inc) => (
                <div
                  key={inc.id}
                  className="glass-card rounded-xl px-4 py-3 flex items-center justify-between text-xs opacity-80"
                >
                  <div>
                    <span className="font-mono-tech text-emerald-300">{inc.id}</span> •{' '}
                    <span className="font-semibold text-white">{inc.emergencyType}</span> —{' '}
                    {inc.touristName}
                  </div>
                  <StatusBadge status="Safe" />
                </div>
              ))}
            </div>
          )}
        </div>

        {/* Nearby Emergency Responders Panel */}
        <div className="lg:col-span-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-display text-base font-bold text-white flex items-center gap-2">
              <Ambulance className="h-4 w-4 text-cyan-400" />
              Nearby Emergency Responders
            </h3>
            {selectedIncidentForDispatch && (
              <span className="text-[11px] font-mono-tech text-cyan-300">
                Target: {selectedIncidentForDispatch}
              </span>
            )}
          </div>

          <div className="space-y-3">
            {responders.map((unit) => {
              const isAvailable = unit.status === 'Available';
              const targetInc =
                incidents.find(
                  (i) => i.id === selectedIncidentForDispatch && i.stage !== 'Resolved'
                ) || activeIncidents[0];

              return (
                <div
                  key={unit.id}
                  className="glass-card rounded-2xl p-4 flex flex-col gap-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <p className="font-display text-sm font-bold text-white">
                        {unit.name}
                      </p>
                      <p className="text-xs text-slate-400">
                        {unit.type} • {unit.vehicle}
                      </p>
                    </div>
                    <StatusBadge status={unit.status} />
                  </div>

                  <div className="flex items-center justify-between text-xs text-slate-300">
                    <span>
                      Distance: <strong className="text-white">{unit.distance}</strong>
                    </span>
                    <span>
                      ETA: <strong className="text-cyan-300">{unit.eta}</strong>
                    </span>
                    <span className="inline-flex items-center gap-1">
                      <Users className="h-3.5 w-3.5 text-purple-400" />
                      {unit.members} crew
                    </span>
                  </div>

                  {isAvailable ? (
                    <button
                      disabled={!targetInc}
                      onClick={() => targetInc && assignResponder(targetInc.id, unit.id)}
                      className="w-full rounded-xl border border-cyan-500/40 bg-cyan-500/15 py-2 text-xs font-semibold text-cyan-200 transition hover:bg-cyan-500/25 disabled:opacity-40 disabled:cursor-not-allowed"
                    >
                      {targetInc
                        ? `Assign to ${targetInc.id} (${targetInc.touristName.split(' ')[0]})`
                        : 'No Active Incident'}
                    </button>
                  ) : (
                    <div className="rounded-xl border border-purple-500/30 bg-purple-500/10 px-3 py-2 text-center text-xs text-purple-200">
                      Currently dispatched to {unit.assignedIncidentId}
                    </div>
                  )}
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}
