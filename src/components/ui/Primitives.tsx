import React from 'react';
import { X, CheckCircle2, AlertTriangle, XCircle, Info } from 'lucide-react';

export type BadgeTone = 'green' | 'blue' | 'orange' | 'red' | 'grey' | 'navy';

const TONE_MAP: Record<BadgeTone, string> = {
  green: 'bg-emerald-50 text-emerald-700 ring-emerald-200',
  blue: 'bg-blue-50 text-blue-700 ring-blue-200',
  orange: 'bg-amber-50 text-amber-700 ring-amber-200',
  red: 'bg-red-50 text-red-700 ring-red-200',
  grey: 'bg-slate-100 text-slate-600 ring-slate-200',
  navy: 'bg-slate-900 text-white ring-slate-800',
};

const DOT_MAP: Record<BadgeTone, string> = {
  green: 'bg-emerald-500',
  blue: 'bg-blue-500',
  orange: 'bg-amber-500',
  red: 'bg-red-500',
  grey: 'bg-slate-400',
  navy: 'bg-blue-400',
};

export function toneForStatus(status: string): BadgeTone {
  const s = status.toLowerCase();
  if (
    s.includes('available') ||
    s.includes('verified') ||
    s.includes('healthy') ||
    s.includes('completed') ||
    s.includes('satisfied') ||
    s.includes('connected') ||
    s.includes('online') ||
    s.includes('operational') ||
    s.includes('approved') ||
    s.includes('active') && !s.includes('hold') ||
    s.includes('accepted') ||
    s.includes('pass') ||
    s.includes('released') ||
    s === 'none'
  ) return 'green';
  if (
    s.includes('charging') ||
    s.includes('in progress') ||
    s.includes('occupied') ||
    s.includes('installed') ||
    s.includes('charging record open') ||
    s.includes('busy')
  ) return 'blue';
  if (
    s.includes('inspection') ||
    s.includes('maintenance') ||
    s.includes('warning') ||
    s.includes('pending') ||
    s.includes('interrupted') ||
    s.includes('degraded') ||
    s.includes('stale') ||
    s.includes('duplicate') ||
    s.includes('marginal') ||
    s.includes('minor') ||
    s.includes('verification required')
  ) return 'orange';
  if (
    s.includes('quarantin') ||
    s.includes('fault') ||
    s.includes('failed') ||
    s.includes('abnormal') ||
    s.includes('inconsistent') ||
    s.includes('disconnected') ||
    s.includes('offline') ||
    s.includes('rejected') ||
    s.includes('damaged') ||
    s.includes('hard hold') ||
    s.includes('swelling') ||
    s.includes('retired') ||
    s.includes('locked') ||
    s.includes('error')
  ) return 'red';
  return 'grey';
}

export const StatusBadge: React.FC<{ label: string; tone?: BadgeTone; dot?: boolean }> = ({
  label,
  tone,
  dot = true,
}) => {
  const t = tone ?? toneForStatus(label);
  return (
    <span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-0.5 text-xs font-medium ring-1 ring-inset whitespace-nowrap ${TONE_MAP[t]}`}>
      {dot && <span className={`h-1.5 w-1.5 rounded-full ${DOT_MAP[t]}`} />}
      {label}
    </span>
  );
};

export const KpiCard: React.FC<{
  title: string;
  value: string | number;
  subtitle?: string;
  icon: React.ReactNode;
  accent?: BadgeTone;
  onClick?: () => void;
}> = ({ title, value, subtitle, icon, accent = 'blue', onClick }) => {
  const iconBg: Record<BadgeTone, string> = {
    green: 'bg-emerald-50 text-emerald-600',
    blue: 'bg-blue-50 text-blue-600',
    orange: 'bg-amber-50 text-amber-600',
    red: 'bg-red-50 text-red-600',
    grey: 'bg-slate-100 text-slate-600',
    navy: 'bg-slate-900 text-white',
  };
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200/80 p-4 shadow-xs transition-all ${
        onClick ? 'cursor-pointer hover:border-blue-300 hover:shadow-sm' : ''
      }`}
    >
      <div className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <p className="text-xs font-medium text-slate-500 truncate">{title}</p>
          <p className="mt-1.5 text-2xl font-bold tracking-tight text-slate-900 tabular-nums">{value}</p>
          {subtitle && <p className="mt-1 text-xs text-slate-500 truncate">{subtitle}</p>}
        </div>
        <div className={`shrink-0 rounded-lg p-2.5 ${iconBg[accent]}`}>{icon}</div>
      </div>
    </div>
  );
};

export const PageHeader: React.FC<{
  title: string;
  moduleTag?: string;
  subtitle: string;
  actions?: React.ReactNode;
}> = ({ title, moduleTag, subtitle, actions }) => (
  <div className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between mb-6">
    <div>
      <div className="flex items-center gap-2.5">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight text-slate-900">{title}</h1>
        {moduleTag && (
          <span className="inline-flex items-center rounded-md bg-slate-900 px-2 py-0.5 text-[11px] font-semibold tracking-wide text-blue-300">
            {moduleTag}
          </span>
        )}
      </div>
      <p className="mt-1 text-sm text-slate-500">{subtitle}</p>
    </div>
    {actions && <div className="flex flex-wrap items-center gap-2">{actions}</div>}
  </div>
);

export const Card: React.FC<{
  title?: string;
  subtitle?: string;
  actions?: React.ReactNode;
  children: React.ReactNode;
  className?: string;
  bodyClassName?: string;
}> = ({ title, subtitle, actions, children, className = '', bodyClassName = 'p-5' }) => (
  <div className={`bg-white rounded-xl border border-slate-200/80 shadow-xs ${className}`}>
    {(title || actions) && (
      <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-100 px-5 py-3.5">
        <div>
          {title && <h3 className="text-sm font-semibold text-slate-900">{title}</h3>}
          {subtitle && <p className="text-xs text-slate-500 mt-0.5">{subtitle}</p>}
        </div>
        {actions && <div className="flex items-center gap-2">{actions}</div>}
      </div>
    )}
    <div className={bodyClassName}>{children}</div>
  </div>
);

export const Modal: React.FC<{
  open: boolean;
  title: string;
  onClose: () => void;
  children: React.ReactNode;
  maxWidth?: string;
}> = ({ open, title, onClose, children, maxWidth = 'max-w-xl' }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/60 backdrop-blur-[2px] p-4">
      <div className={`w-full ${maxWidth} rounded-2xl bg-white shadow-2xl border border-slate-200 max-h-[90vh] flex flex-col`}>
        <div className="flex items-center justify-between border-b border-slate-100 px-5 py-4">
          <h3 className="text-base font-semibold text-slate-900">{title}</h3>
          <button
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-100 hover:text-slate-700 transition-colors"
            aria-label="Close modal"
          >
            <X className="h-4 w-4" />
          </button>
        </div>
        <div className="overflow-y-auto px-5 py-4">{children}</div>
      </div>
    </div>
  );
};

export const FeedbackBanner: React.FC<{
  feedback: { ok: boolean; message: string } | null;
  onDismiss?: () => void;
}> = ({ feedback, onDismiss }) => {
  if (!feedback) return null;
  return (
    <div
      className={`mb-4 flex items-center justify-between gap-3 rounded-xl border px-4 py-3 text-sm ${
        feedback.ok
          ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
          : 'border-red-200 bg-red-50 text-red-800'
      }`}
    >
      <div className="flex items-center gap-2.5">
        {feedback.ok ? <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-600" /> : <XCircle className="h-4 w-4 shrink-0 text-red-600" />}
        <span className="font-medium">{feedback.message}</span>
      </div>
      {onDismiss && (
        <button onClick={onDismiss} className="text-current opacity-70 hover:opacity-100">
          <X className="h-4 w-4" />
        </button>
      )}
    </div>
  );
};

export const InfoNote: React.FC<{ children: React.ReactNode; tone?: 'blue' | 'amber' | 'red' }> = ({ children, tone = 'blue' }) => {
  const styles = {
    blue: 'bg-blue-50 border-blue-200 text-blue-800',
    amber: 'bg-amber-50 border-amber-200 text-amber-800',
    red: 'bg-red-50 border-red-200 text-red-800',
  };
  const Icon = tone === 'blue' ? Info : AlertTriangle;
  return (
    <div className={`flex items-start gap-2.5 rounded-xl border px-4 py-3 text-xs leading-relaxed ${styles[tone]}`}>
      <Icon className="h-4 w-4 shrink-0 mt-0.5" />
      <div>{children}</div>
    </div>
  );
};

export const formatDateTime = (iso: string | null | undefined) => {
  if (!iso) return 'Unknown';
  try {
    return new Date(iso).toLocaleString('en-IN', {
      year: 'numeric',
      month: 'short',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return iso;
  }
};

export const inputCls =
  'w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 placeholder:text-slate-400 focus:border-blue-500 focus:outline-none focus:ring-2 focus:ring-blue-500/20';

export const labelCls = 'block text-xs font-semibold text-slate-700 mb-1.5';

export const btnPrimary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-blue-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-blue-700 transition-colors disabled:opacity-50 cursor-pointer';

export const btnSecondary =
  'inline-flex items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors cursor-pointer';

export const btnDanger =
  'inline-flex items-center justify-center gap-1.5 rounded-lg bg-red-600 px-3.5 py-2 text-sm font-medium text-white hover:bg-red-700 transition-colors cursor-pointer';
