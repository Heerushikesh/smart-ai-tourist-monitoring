import React, { useMemo, useState } from 'react';
import {
  Battery,
  Compass,
  HeartPulse,
  Mail,
  MapPin,
  Phone,
  PhoneCall,
  Plus,
  Search,
  ShieldAlert,
  UserCheck,
  X,
} from 'lucide-react';
import { useSystem } from '../context/systemStore';
import { StatusBadge } from '../components/StatusBadge';

export function TouristProfilesPage() {
  const {
    tourists,
    zones,
    selectedTouristId,
    setSelectedTouristId,
    setActivePage,
    updateTouristStatus,
    triggerSOS,
    addTourist,
  } = useSystem();

  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [detailOpen, setDetailOpen] = useState(false);
  const [addModalOpen, setAddModalOpen] = useState(false);

  const [form, setForm] = useState({
    name: '',
    nationality: '',
    age: '28',
    phone: '',
    email: '',
    zoneId: zones[0]?.id || 'zone-harbor',
    location: '',
    emergencyName: '',
    emergencyRelation: 'Spouse',
    emergencyPhone: '',
    deviceType: 'Aegis Smart Band v3',
  });

  const filteredTourists = useMemo(() => {
    const q = search.trim().toLowerCase();
    return tourists.filter((t) => {
      const matchStatus = statusFilter === 'All' || t.status === statusFilter;
      const matchSearch =
        !q ||
        t.id.toLowerCase().includes(q) ||
        t.name.toLowerCase().includes(q) ||
        t.location.toLowerCase().includes(q) ||
        t.nationality.toLowerCase().includes(q);
      return matchStatus && matchSearch;
    });
  }, [tourists, search, statusFilter]);

  const activeProfile = useMemo(
    () => tourists.find((t) => t.id === selectedTouristId) || tourists[0],
    [tourists, selectedTouristId]
  );

  const openDetails = (touristId) => {
    setSelectedTouristId(touristId);
    setDetailOpen(true);
  };

  const handleCreateTourist = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.phone.trim() || !form.emergencyName.trim()) return;
    const created = addTourist(form);
    setSelectedTouristId(created.id);
    setAddModalOpen(false);
    setForm({
      name: '',
      nationality: '',
      age: '28',
      phone: '',
      email: '',
      zoneId: zones[0]?.id || 'zone-harbor',
      location: '',
      emergencyName: '',
      emergencyRelation: 'Spouse',
      emergencyPhone: '',
      deviceType: 'Aegis Smart Band v3',
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header & Controls */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col lg:flex-row lg:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white">
            Tourist Digital Identity & Safety Profiles
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            Manage registered travelers, emergency next-of-kin contacts, wearable device health, and rapid status controls.
          </p>
        </div>

        <button
          onClick={() => setAddModalOpen(true)}
          className="inline-flex items-center justify-center gap-2 rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-4 py-2.5 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:from-cyan-400 hover:to-blue-500 transition"
        >
          <Plus className="h-4 w-4" />
          Register New Tourist
        </button>
      </div>

      {/* Search & Status Filter */}
      <div className="glass-card rounded-2xl p-4 flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search tourist ID, name, nationality, or zone..."
            className="w-full rounded-xl border border-slate-700/80 bg-slate-950/75 py-2.5 pl-10 pr-4 text-sm text-white placeholder:text-slate-500 focus:border-cyan-400 focus:outline-none"
          />
        </div>

        <div className="flex flex-wrap gap-2">
          {['All', 'Safe', 'Warning', 'Emergency'].map((st) => (
            <button
              key={st}
              onClick={() => setStatusFilter(st)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
                statusFilter === st
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              {st}
            </button>
          ))}
        </div>
      </div>

      {/* Profile Cards Grid */}
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3">
        {filteredTourists.map((t) => (
          <div
            key={t.id}
            className={`glass-card rounded-2xl p-5 flex flex-col justify-between gap-4 ${
              selectedTouristId === t.id ? 'border-cyan-400/50 ring-1 ring-cyan-400/20' : ''
            }`}
          >
            <div className="space-y-3">
              <div className="flex items-start justify-between gap-3">
                <div className="flex items-center gap-3 min-w-0">
                  <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-cyan-400/30 bg-gradient-to-br from-cyan-500/25 via-blue-600/20 to-purple-600/25 font-display text-sm font-bold text-cyan-200">
                    {t.name
                      .split(' ')
                      .map((n) => n[0])
                      .join('')
                      .slice(0, 2)}
                  </div>
                  <div className="min-w-0">
                    <p className="truncate font-display text-base font-bold text-white">
                      {t.name}
                    </p>
                    <p className="font-mono-tech text-xs text-cyan-300">
                      {t.id} • {t.nationality}
                    </p>
                  </div>
                </div>
                <StatusBadge status={t.status} />
              </div>

              <div className="space-y-2 rounded-xl border border-slate-800/80 bg-slate-950/60 p-3 text-xs">
                <div className="flex items-center gap-2 text-slate-300">
                  <Phone className="h-3.5 w-3.5 text-cyan-400 shrink-0" />
                  <span className="font-mono-tech">{t.phone}</span>
                </div>
                <div className="flex items-center gap-2 text-slate-300 truncate">
                  <Mail className="h-3.5 w-3.5 text-purple-400 shrink-0" />
                  <span className="truncate">{t.email}</span>
                </div>
                <div className="flex items-start gap-2 text-slate-200">
                  <MapPin className="h-3.5 w-3.5 text-emerald-400 shrink-0 mt-0.5" />
                  <span>{t.location}</span>
                </div>
              </div>

              <div className="rounded-xl border border-slate-800/70 bg-slate-900/50 p-3 text-xs">
                <p className="text-[11px] uppercase tracking-wider text-slate-400">
                  Emergency Contact
                </p>
                <p className="mt-1 font-semibold text-white">
                  {t.emergencyContact.name}{' '}
                  <span className="font-normal text-slate-400">
                    ({t.emergencyContact.relation})
                  </span>
                </p>
                <p className="font-mono-tech text-cyan-300">
                  {t.emergencyContact.phone}
                </p>
              </div>
            </div>

            <div className="flex items-center gap-2 pt-1">
              <button
                onClick={() => openDetails(t.id)}
                className="flex-1 rounded-xl border border-cyan-500/35 bg-cyan-500/15 py-2 text-xs font-semibold text-cyan-200 hover:bg-cyan-500/25 transition"
              >
                View Full Profile
              </button>
              <button
                onClick={() => setActivePage('map', t.id)}
                className="rounded-xl border border-slate-700 bg-slate-900 px-3 py-2 text-xs font-medium text-slate-200 hover:border-cyan-400/50 transition"
              >
                Map
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* Detailed Profile View Modal */}
      {detailOpen && activeProfile && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <div className="glass-panel w-full max-w-2xl rounded-2xl p-6 max-h-[90vh] overflow-y-auto space-y-5 border border-cyan-400/30">
            <div className="flex items-start justify-between gap-4 border-b border-slate-800 pb-4">
              <div className="flex items-center gap-3.5">
                <div className="flex h-14 w-14 items-center justify-center rounded-2xl border border-cyan-400/40 bg-gradient-to-br from-cyan-500/30 to-purple-600/30 font-display text-lg font-bold text-white">
                  {activeProfile.name
                    .split(' ')
                    .map((n) => n[0])
                    .join('')
                    .slice(0, 2)}
                </div>
                <div>
                  <div className="flex items-center gap-2.5">
                    <h3 className="font-display text-xl font-bold text-white">
                      {activeProfile.name}
                    </h3>
                    <StatusBadge status={activeProfile.status} size="md" pulse />
                  </div>
                  <p className="mt-0.5 font-mono-tech text-xs text-cyan-300">
                    {activeProfile.id} • Age {activeProfile.age} • {activeProfile.nationality}
                  </p>
                </div>
              </div>

              <button
                onClick={() => setDetailOpen(false)}
                className="rounded-xl p-1.5 text-slate-400 hover:bg-white/10 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-4 sm:grid-cols-2">
              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2 text-xs">
                <p className="font-mono-tech uppercase tracking-wider text-cyan-400">
                  Contact & Device
                </p>
                <p className="text-slate-200">
                  <span className="text-slate-400">Phone:</span> {activeProfile.phone}
                </p>
                <p className="text-slate-200">
                  <span className="text-slate-400">Email:</span> {activeProfile.email}
                </p>
                <p className="text-slate-200">
                  <span className="text-slate-400">Wearable:</span> {activeProfile.deviceType}
                </p>
                <p className="text-slate-200">
                  <span className="text-slate-400">Location:</span> {activeProfile.location}
                </p>
              </div>

              <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 space-y-2 text-xs">
                <p className="font-mono-tech uppercase tracking-wider text-purple-400">
                  Live Biometrics & Risk
                </p>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <HeartPulse className="h-3.5 w-3.5 text-rose-400" /> Heart Rate
                  </span>
                  <span className="font-semibold text-white">{activeProfile.heartRate} bpm</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Battery className="h-3.5 w-3.5 text-emerald-400" /> Device Battery
                  </span>
                  <span className="font-semibold text-white">{activeProfile.batteryLevel}%</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400 flex items-center gap-1.5">
                    <Compass className="h-3.5 w-3.5 text-cyan-400" /> Movement Speed
                  </span>
                  <span className="font-semibold text-white">{activeProfile.speed}</span>
                </div>
                <div className="flex items-center justify-between">
                  <span className="text-slate-400">AI Risk Score</span>
                  <span className="font-mono-tech font-bold text-cyan-300">
                    {activeProfile.aiRiskScore}%
                  </span>
                </div>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-900/60 p-4 text-xs space-y-2">
              <p className="font-mono-tech uppercase tracking-wider text-slate-400">
                Emergency Next-of-Kin
              </p>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
                <div>
                  <p className="text-sm font-semibold text-white">
                    {activeProfile.emergencyContact.name} ({activeProfile.emergencyContact.relation})
                  </p>
                  <p className="font-mono-tech text-cyan-300">
                    {activeProfile.emergencyContact.phone}
                  </p>
                </div>
                <span className="inline-flex items-center gap-1.5 rounded-lg border border-emerald-500/30 bg-emerald-500/10 px-3 py-1.5 text-emerald-300">
                  <PhoneCall className="h-3.5 w-3.5" />
                  2-Way Satellite Link Ready
                </span>
              </div>
            </div>

            <div className="rounded-xl border border-slate-800 bg-slate-950/60 p-4 text-xs">
              <p className="font-mono-tech uppercase tracking-wider text-slate-400 mb-2">
                Registered Daily Itinerary
              </p>
              <div className="flex flex-wrap gap-2">
                {activeProfile.itinerary.map((stop, idx) => (
                  <span
                    key={idx}
                    className="rounded-lg border border-slate-700/80 bg-slate-900 px-3 py-1.5 text-slate-200"
                  >
                    {stop}
                  </span>
                ))}
              </div>
            </div>

            {/* Operator Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 pt-2 border-t border-slate-800">
              <div className="flex items-center gap-2">
                <span className="text-xs text-slate-400">Set Status:</span>
                {['Safe', 'Warning', 'Emergency'].map((st) => (
                  <button
                    key={st}
                    onClick={() => updateTouristStatus(activeProfile.id, st)}
                    className={`rounded-lg border px-2.5 py-1 text-xs font-semibold transition ${
                      activeProfile.status === st
                        ? 'border-cyan-400 bg-cyan-500/20 text-white'
                        : 'border-slate-700 bg-slate-900 text-slate-400 hover:text-white'
                    }`}
                  >
                    {st}
                  </button>
                ))}
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => {
                    setDetailOpen(false);
                    setActivePage('map', activeProfile.id);
                  }}
                  className="rounded-xl border border-slate-700 bg-slate-900 px-3.5 py-2 text-xs font-semibold text-slate-200 hover:border-cyan-400/50"
                >
                  Track on Map
                </button>
                <button
                  onClick={() => {
                    triggerSOS({
                      touristId: activeProfile.id,
                      emergencyType: 'Profile Escalated SOS',
                      notes: `Triggered from Tourist Profile view for ${activeProfile.name}.`,
                    });
                    setDetailOpen(false);
                    setActivePage('emergency');
                  }}
                  className="inline-flex items-center gap-1.5 rounded-xl bg-rose-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-rose-500 transition"
                >
                  <ShieldAlert className="h-3.5 w-3.5" />
                  Trigger SOS
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Register New Tourist Modal */}
      {addModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm">
          <form
            onSubmit={handleCreateTourist}
            className="glass-panel w-full max-w-lg rounded-2xl p-6 space-y-4 border border-cyan-400/30 max-h-[90vh] overflow-y-auto"
          >
            <div className="flex items-center justify-between border-b border-slate-800 pb-3">
              <h3 className="font-display text-lg font-bold text-white flex items-center gap-2">
                <UserCheck className="h-5 w-5 text-cyan-400" />
                Register Tourist Beacon Profile
              </h3>
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-slate-400">Full Name *</label>
                <input
                  required
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  placeholder="e.g. Maya Patel"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Nationality</label>
                <input
                  value={form.nationality}
                  onChange={(e) => setForm({ ...form, nationality: e.target.value })}
                  placeholder="e.g. Canada"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Phone Number *</label>
                <input
                  required
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                  placeholder="+1 555 234 5678"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Email</label>
                <input
                  type="email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  placeholder="tourist@example.com"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Initial Safe Zone</label>
                <select
                  value={form.zoneId}
                  onChange={(e) => setForm({ ...form, zoneId: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  {zones.map((z) => (
                    <option key={z.id} value={z.id}>
                      {z.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="text-xs text-slate-400">Wearable / Beacon</label>
                <select
                  value={form.deviceType}
                  onChange={(e) => setForm({ ...form, deviceType: e.target.value })}
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                >
                  <option>Aegis Smart Band v3</option>
                  <option>Mobile SOS Beacon</option>
                  <option>AR Tourist Tag</option>
                </select>
              </div>
            </div>

            <div className="border-t border-slate-800 pt-3 grid gap-3 sm:grid-cols-2">
              <div>
                <label className="text-xs text-slate-400">Emergency Contact Name *</label>
                <input
                  required
                  value={form.emergencyName}
                  onChange={(e) => setForm({ ...form, emergencyName: e.target.value })}
                  placeholder="Next-of-kin name"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
              <div>
                <label className="text-xs text-slate-400">Emergency Contact Phone *</label>
                <input
                  required
                  value={form.emergencyPhone}
                  onChange={(e) => setForm({ ...form, emergencyPhone: e.target.value })}
                  placeholder="+1 555 889 1122"
                  className="mt-1 w-full rounded-xl border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-white focus:border-cyan-400 focus:outline-none"
                />
              </div>
            </div>

            <div className="flex justify-end gap-2 pt-2">
              <button
                type="button"
                onClick={() => setAddModalOpen(false)}
                className="rounded-xl border border-slate-700 px-4 py-2 text-xs font-semibold text-slate-300"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="rounded-xl bg-gradient-to-r from-cyan-500 to-blue-600 px-5 py-2 text-xs font-semibold text-white"
              >
                Activate Beacon
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
}
