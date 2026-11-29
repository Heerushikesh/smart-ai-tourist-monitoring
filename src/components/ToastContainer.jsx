import React from 'react';
import { AlertTriangle, CheckCircle2, Info, ShieldAlert, X } from 'lucide-react';
import { useSystem } from '../context/systemStore';

const TOAST_META = {
  danger: {
    icon: ShieldAlert,
    border: 'border-rose-500/45',
    bg: 'from-rose-950/90 to-slate-950/95',
    iconColor: 'text-rose-400',
  },
  warning: {
    icon: AlertTriangle,
    border: 'border-amber-500/45',
    bg: 'from-amber-950/85 to-slate-950/95',
    iconColor: 'text-amber-400',
  },
  success: {
    icon: CheckCircle2,
    border: 'border-emerald-500/45',
    bg: 'from-emerald-950/85 to-slate-950/95',
    iconColor: 'text-emerald-400',
  },
  info: {
    icon: Info,
    border: 'border-cyan-500/45',
    bg: 'from-cyan-950/85 to-slate-950/95',
    iconColor: 'text-cyan-400',
  },
};

export function ToastContainer() {
  const { toasts, dismissToast } = useSystem();

  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-50 flex w-full max-w-sm flex-col gap-2.5 px-4 sm:px-0 pointer-events-none">
      {toasts.map((toast) => {
        const meta = TOAST_META[toast.type] || TOAST_META.info;
        const Icon = meta.icon;
        return (
          <div
            key={toast.id}
            className={`pointer-events-auto animate-toast rounded-xl border bg-gradient-to-br ${meta.bg} ${meta.border} p-3.5 shadow-2xl backdrop-blur-xl`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 shrink-0 ${meta.iconColor}`}>
                <Icon className="h-5 w-5" />
              </div>
              <div className="min-w-0 flex-1">
                <p className="text-sm font-semibold text-white">{toast.title}</p>
                <p className="mt-0.5 text-xs leading-relaxed text-slate-300">
                  {toast.message}
                </p>
              </div>
              <button
                onClick={() => dismissToast(toast.id)}
                className="rounded-lg p-1 text-slate-400 transition hover:bg-white/10 hover:text-white"
                aria-label="Dismiss notification"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
          </div>
        );
      })}
    </div>
  );
}
