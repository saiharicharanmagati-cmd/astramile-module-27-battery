import React, { useState } from 'react';
import { Bell, CheckCheck } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, PageHeader, StatusBadge, btnSecondary, formatDateTime } from '../components/ui/Primitives';

export const NotificationsPage: React.FC = () => {
  const { notifications, markNotificationRead, markAllNotificationsRead, openBatteryProfile } = useApp();
  const [filter, setFilter] = useState<'all' | 'unread' | 'error'>('all');

  const list = notifications.filter((n) => {
    if (filter === 'unread') return !n.read;
    if (filter === 'error') return n.severity === 'error' || n.severity === 'warning';
    return true;
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Notifications & Alerts"
        moduleTag="ALERTS"
        subtitle="Role-targeted in-app notifications covering registration, charging events, quarantine holds, stale data, and hardware faults."
        actions={
          <button onClick={markAllNotificationsRead} className={btnSecondary}>
            <CheckCheck className="h-4 w-4" /> Mark All Read
          </button>
        }
      />

      <div className="flex gap-2">
        {[
          ['all', `All (${notifications.length})`],
          ['unread', `Unread (${notifications.filter((n) => !n.read).length})`],
          ['error', `Warnings & Critical (${notifications.filter((n) => n.severity === 'error' || n.severity === 'warning').length})`],
        ].map(([k, lbl]) => (
          <button
            key={k}
            onClick={() => setFilter(k as typeof filter)}
            className={`rounded-lg px-3 py-1.5 text-xs font-medium cursor-pointer transition-colors ${
              filter === k ? 'bg-slate-900 text-white' : 'bg-white border border-slate-200 text-slate-600 hover:bg-slate-50'
            }`}
          >
            {lbl}
          </button>
        ))}
      </div>

      <Card bodyClassName="divide-y divide-slate-100 p-0">
        {list.map((n) => (
          <div
            key={n.id}
            onClick={() => markNotificationRead(n.id)}
            className={`flex flex-col sm:flex-row sm:items-center justify-between gap-3 px-5 py-4 cursor-pointer hover:bg-slate-50 ${
              !n.read ? 'bg-blue-50/40' : ''
            }`}
          >
            <div className="flex items-start gap-3">
              <div className={`mt-0.5 rounded-lg p-2 ${n.severity === 'error' ? 'bg-red-100 text-red-600' : n.severity === 'warning' ? 'bg-amber-100 text-amber-600' : n.severity === 'success' ? 'bg-emerald-100 text-emerald-600' : 'bg-blue-100 text-blue-600'}`}>
                <Bell className="h-4 w-4" />
              </div>
              <div>
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-sm font-semibold text-slate-900">{n.title}</span>
                  <StatusBadge label={n.category} tone={n.severity === 'error' ? 'red' : n.severity === 'warning' ? 'orange' : n.severity === 'success' ? 'green' : 'blue'} />
                  {!n.read && <span className="rounded-full bg-blue-600 px-1.5 py-0.5 text-[10px] font-bold text-white">NEW</span>}
                </div>
                <p className="mt-1 text-xs text-slate-700">{n.message}</p>
                <p className="mt-1 text-[11px] text-slate-400">
                  Target roles: {n.targetRoles.join(', ')} · {formatDateTime(n.timestamp)}
                </p>
              </div>
            </div>
            {n.relatedId?.startsWith('BAT-') && (
              <button
                onClick={(e) => {
                  e.stopPropagation();
                  openBatteryProfile(n.relatedId!);
                }}
                className="shrink-0 text-xs font-semibold text-blue-600 hover:underline font-mono"
              >
                Open {n.relatedId} →
              </button>
            )}
          </div>
        ))}
      </Card>
    </div>
  );
};
