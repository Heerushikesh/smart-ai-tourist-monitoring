import React from 'react';

const STATUS_STYLES = {
  Safe: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-400/35',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  Warning: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-400/35',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  Emergency: {
    bg: 'bg-rose-500/15',
    border: 'border-rose-400/40',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
  },
  Critical: {
    bg: 'bg-rose-500/15',
    border: 'border-rose-400/45',
    text: 'text-rose-300',
    dot: 'bg-rose-400',
  },
  High: {
    bg: 'bg-orange-500/15',
    border: 'border-orange-400/40',
    text: 'text-orange-300',
    dot: 'bg-orange-400',
  },
  Medium: {
    bg: 'bg-amber-500/15',
    border: 'border-amber-400/35',
    text: 'text-amber-300',
    dot: 'bg-amber-400',
  },
  Low: {
    bg: 'bg-cyan-500/15',
    border: 'border-cyan-400/35',
    text: 'text-cyan-300',
    dot: 'bg-cyan-400',
  },
  Available: {
    bg: 'bg-emerald-500/15',
    border: 'border-emerald-400/35',
    text: 'text-emerald-300',
    dot: 'bg-emerald-400',
  },
  Dispatched: {
    bg: 'bg-purple-500/15',
    border: 'border-purple-400/35',
    text: 'text-purple-300',
    dot: 'bg-purple-400',
  },
};

export function StatusBadge({ status, pulse = false, size = 'sm' }) {
  const style = STATUS_STYLES[status] || STATUS_STYLES.Low;
  const padding = size === 'md' ? 'px-3 py-1 text-xs' : 'px-2.5 py-0.5 text-[11px]';

  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border font-medium tracking-wide ${padding} ${style.bg} ${style.border} ${style.text}`}
    >
      <span className="relative flex h-2 w-2">
        {(pulse || status === 'Emergency' || status === 'Critical') && (
          <span
            className={`absolute inline-flex h-full w-full rounded-full opacity-75 animate-ping ${style.dot}`}
          />
        )}
        <span className={`relative inline-flex h-2 w-2 rounded-full ${style.dot}`} />
      </span>
      {status}
    </span>
  );
}
