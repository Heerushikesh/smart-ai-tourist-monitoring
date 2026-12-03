import React, { useEffect, useMemo, useState } from 'react';
import {
  Area,
  AreaChart,
  Bar,
  BarChart,
  CartesianGrid,
  Cell,
  Legend,
  Line,
  LineChart,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  BarChart3,
  Clock,
  Download,
  ShieldCheck,
  TrendingUp,
} from 'lucide-react';
import { ANALYTICS_DATASETS } from '../data/mockData';
import { useSystem } from '../context/systemStore';

function CustomTooltip({ active, payload, label }) {
  if (!active || !payload?.length) return null;
  return (
    <div className="rounded-xl border border-cyan-500/35 bg-[#070d1f]/95 px-3.5 py-2.5 text-xs shadow-2xl backdrop-blur-xl">
      {label && <p className="mb-1.5 font-semibold text-white">{label}</p>}
      <div className="space-y-1">
        {payload.map((entry) => (
          <p
            key={entry.name}
            className="flex items-center justify-between gap-4"
            style={{ color: entry.color || '#22d3ee' }}
          >
            <span>{entry.name}:</span>
            <span className="font-mono-tech font-bold text-white">
              {entry.value}
            </span>
          </p>
        ))}
      </div>
    </div>
  );
}

export function AnalyticsReportsPage() {
  const { stats, alerts, addToast, backendConnected } = useSystem();
  const [timeframe, setTimeframe] = useState('24h');
  const [serverDataset, setServerDataset] = useState(null);

  useEffect(() => {
    if (!backendConnected) return undefined;
    let cancelled = false;
    fetch(`/api/analytics?timeframe=${timeframe}`)
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (!cancelled && data?.activityOverTime) {
          setServerDataset(data);
        }
      })
      .catch(() => {});
    return () => {
      cancelled = true;
    };
  }, [timeframe, backendConnected]);

  const dataset =
    backendConnected && serverDataset?.timeframe === timeframe
      ? serverDataset
      : ANALYTICS_DATASETS[timeframe];

  const safetyDistribution = useMemo(
    () => [
      { name: 'Safe', value: stats.safeCount, color: '#10b981' },
      { name: 'Warning', value: stats.warningCount, color: '#f59e0b' },
      { name: 'Emergency', value: stats.emergencyCount, color: '#f43f5e' },
    ],
    [stats]
  );

  const handleExportReport = () => {
    const report = {
      generatedAt: new Date().toISOString(),
      timeframe,
      summary: {
        totalMonitored: stats.totalMonitored,
        trackedProfiles: stats.trackedProfiles,
        safeCount: stats.safeCount,
        warningCount: stats.warningCount,
        emergencyCount: stats.emergencyCount,
        activeAlerts: stats.activeAlertsCount,
      },
      analytics: dataset,
      recentAlerts: alerts.slice(0, 10),
    };

    const blob = new Blob([JSON.stringify(report, null, 2)], {
      type: 'application/json',
    });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `aegistour-safety-report-${timeframe}.json`;
    link.click();
    URL.revokeObjectURL(url);

    addToast({
      title: 'Safety Report Exported',
      message: `Downloaded telemetry analytics report (${timeframe}) as JSON.`,
      type: 'success',
    });
  };

  return (
    <div className="mx-auto max-w-7xl space-y-6 px-4 py-6 sm:px-6">
      {/* Header & Timeframe Selector */}
      <div className="glass-panel rounded-2xl p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="font-display text-lg font-bold text-white flex items-center gap-2">
            <BarChart3 className="h-5 w-5 text-cyan-400" />
            AI Safety Analytics & Operational Reports
          </h2>
          <p className="mt-0.5 text-xs sm:text-sm text-slate-400">
            Real-time intelligence on tourist footfall, geofence alerts, safety ratios, and emergency response SLA velocity.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {['24h', '7d', '30d'].map((tf) => (
            <button
              key={tf}
              onClick={() => setTimeframe(tf)}
              className={`rounded-xl px-3.5 py-2 text-xs font-semibold border transition ${
                timeframe === tf
                  ? 'border-cyan-400/50 bg-cyan-500/20 text-cyan-200'
                  : 'border-slate-800 bg-slate-900/60 text-slate-400 hover:text-white'
              }`}
            >
              {tf === '24h' ? 'Last 24 Hours' : tf === '7d' ? 'Last 7 Days' : 'Last 30 Days'}
            </button>
          ))}

          <button
            onClick={handleExportReport}
            className="inline-flex items-center gap-1.5 rounded-xl bg-gradient-to-r from-cyan-500 to-purple-600 px-4 py-2 text-xs font-semibold text-white shadow-lg shadow-cyan-500/20 hover:opacity-95 transition"
          >
            <Download className="h-3.5 w-3.5" />
            Export Report
          </button>
        </div>
      </div>

      {/* Summary Metric Strip */}
      <div className="grid gap-4 sm:grid-cols-3">
        <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">AI Avg Response Time</p>
            <p className="mt-1 font-display text-2xl font-bold text-cyan-300">2.7 mins</p>
            <p className="text-[11px] text-emerald-300">72% faster than manual dispatch</p>
          </div>
          <Clock className="h-8 w-8 text-cyan-400/80" />
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Zone Safety Index</p>
            <p className="mt-1 font-display text-2xl font-bold text-emerald-300">97.4%</p>
            <p className="text-[11px] text-slate-400">Across 5 monitored corridors</p>
          </div>
          <ShieldCheck className="h-8 w-8 text-emerald-400/80" />
        </div>

        <div className="glass-card rounded-2xl p-4 flex items-center justify-between">
          <div>
            <p className="text-xs text-slate-400">Anomaly Prediction Accuracy</p>
            <p className="mt-1 font-display text-2xl font-bold text-purple-300">94.8%</p>
            <p className="text-[11px] text-slate-400">Multi-sensor fusion confidence</p>
          </div>
          <TrendingUp className="h-8 w-8 text-purple-400/80" />
        </div>
      </div>

      {/* Row 1: Tourist Activity & Safety Statistics */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="lg:col-span-8 glass-panel rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-white">
              Tourist Activity Volume
            </h3>
            <p className="text-xs text-slate-400">
              Active monitored beacons & smart-city tourism density over time
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={dataset.activityOverTime}>
                <defs>
                  <linearGradient id="touristActivityGrad" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#22d3ee" stopOpacity={0.45} />
                    <stop offset="95%" stopColor="#22d3ee" stopOpacity={0} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="time" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Area
                  type="monotone"
                  dataKey="tourists"
                  name="Active Tourists"
                  stroke="#22d3ee"
                  strokeWidth={2.5}
                  fillOpacity={1}
                  fill="url(#touristActivityGrad)"
                />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="lg:col-span-4 glass-panel rounded-2xl p-5 flex flex-col justify-between">
          <div>
            <h3 className="font-display text-base font-bold text-white">
              Live Safety Status Breakdown
            </h3>
            <p className="text-xs text-slate-400">
              Real-time distribution across tracked tourist profiles
            </p>
          </div>

          <div className="h-56 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={safetyDistribution}
                  cx="50%"
                  cy="50%"
                  innerRadius={52}
                  outerRadius={78}
                  paddingAngle={4}
                  dataKey="value"
                >
                  {safetyDistribution.map((entry) => (
                    <Cell key={entry.name} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip content={<CustomTooltip />} />
              </PieChart>
            </ResponsiveContainer>
          </div>

          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            {safetyDistribution.map((item) => (
              <div
                key={item.name}
                className="rounded-xl border border-slate-800 bg-slate-900/70 p-2"
              >
                <p className="font-semibold" style={{ color: item.color }}>
                  {item.name}
                </p>
                <p className="mt-0.5 font-display text-base font-bold text-white">
                  {item.value}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Row 2: Response Times & Daily Alerts */}
      <div className="grid gap-6 lg:grid-cols-2">
        <div className="glass-panel rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-white">
              Emergency Response Times (Minutes)
            </h3>
            <p className="text-xs text-slate-400">
              AI-automated dispatch velocity vs. traditional manual reporting
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={dataset.responseTimes}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="period" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} unit="m" />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Line
                  type="monotone"
                  dataKey="aiAvgMin"
                  name="AI Dispatch Avg (min)"
                  stroke="#22d3ee"
                  strokeWidth={3}
                  dot={{ r: 4, fill: '#22d3ee' }}
                />
                <Line
                  type="monotone"
                  dataKey="traditionalMin"
                  name="Traditional Avg (min)"
                  stroke="#a855f7"
                  strokeWidth={2}
                  strokeDasharray="5 5"
                  dot={{ r: 3, fill: '#a855f7' }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="glass-panel rounded-2xl p-5">
          <div className="mb-4">
            <h3 className="font-display text-base font-bold text-white">
              Daily Alerts by AI Detection Engine
            </h3>
            <p className="text-xs text-slate-400">
              Geofence breaches, inactive beacons, crowd surges, and distress signals
            </p>
          </div>
          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dataset.dailyAlerts}>
                <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
                <XAxis dataKey="day" stroke="#94a3b8" fontSize={12} />
                <YAxis stroke="#94a3b8" fontSize={12} />
                <Tooltip content={<CustomTooltip />} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Bar dataKey="geofence" name="Geofence" stackId="a" fill="#f43f5e" radius={[0, 0, 0, 0]} />
                <Bar dataKey="inactive" name="Inactive" stackId="a" fill="#f59e0b" />
                <Bar dataKey="crowd" name="Crowd Surge" stackId="a" fill="#38bdf8" />
                <Bar dataKey="distress" name="Distress" stackId="a" fill="#a855f7" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      {/* Row 3: Tourist Activity by Location */}
      <div className="glass-panel rounded-2xl p-5">
        <div className="mb-4">
          <h3 className="font-display text-base font-bold text-white">
            Tourist Activity & Alert Hotspots by Location
          </h3>
          <p className="text-xs text-slate-400">
            Comparison of visitor footfall vs triggered safety alerts across smart-city zones
          </p>
        </div>
        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={dataset.activityByLocation} layout="vertical" margin={{ left: 20 }}>
              <CartesianGrid strokeDasharray="3 3" stroke="#1e293b" />
              <XAxis type="number" stroke="#94a3b8" fontSize={12} />
              <YAxis dataKey="zone" type="category" stroke="#cbd5e1" fontSize={12} width={130} />
              <Tooltip content={<CustomTooltip />} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="visitors" name="Monitored Visitors" fill="#3b82f6" radius={[0, 6, 6, 0]} />
              <Bar dataKey="alerts" name="Safety Alerts" fill="#f43f5e" radius={[0, 6, 6, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
