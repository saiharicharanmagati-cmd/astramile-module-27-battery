import React, { useState } from 'react';
import { Database, RotateCcw, Save, Server } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { API_ENDPOINTS, POSTGRES_TABLES } from '../data/dbSchema';
import {
  Card,
  FeedbackBanner,
  InfoNote,
  PageHeader,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';

export const SettingsPage: React.FC = () => {
  const { settings, updateSettings, chemistryProfiles, resetDemoData } = useApp();
  const [orgName, setOrgName] = useState(settings.organizationName);
  const [staleMin, setStaleMin] = useState(settings.staleThresholdMinutes);
  const [retentionDays, setRetentionDays] = useState(settings.retentionDays);
  const [mqttBroker, setMqttBroker] = useState(settings.mqttBroker);
  const [emailNotifications, setEmailNotifications] = useState(settings.emailNotifications);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    updateSettings({
      organizationName: orgName,
      staleThresholdMinutes: Number(staleMin),
      retentionDays: Number(retentionDays),
      mqttBroker,
      emailNotifications,
    });
    setFeedback({ ok: true, message: 'Organization & integration settings saved and audited.' });
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Settings & System Architecture"
        moduleTag="CONFIGURATION"
        subtitle="Organization settings, site management, chemistry policies, PostgreSQL 24-table schema, and /api/v1/batteries REST API specification."
        actions={
          <button
            onClick={() => {
              resetDemoData();
              setFeedback({ ok: true, message: 'Demo dataset restored to initial state.' });
            }}
            className={btnSecondary}
          >
            <RotateCcw className="h-4 w-4" /> Reset Demo Data
          </button>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <InfoNote tone="amber">
        <strong>Safety Policy Boundary:</strong> Charging limits, temperature limits, and battery acceptance criteria must come from manufacturer-approved policies and authorized hardware specifications. This software does not independently define or override hardware safety limits.
      </InfoNote>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Organization &amp; Hardware Integration Settings">
          <form onSubmit={handleSave} className="space-y-3.5">
            <div><label className={labelCls}>Organization Name</label><input value={orgName} onChange={(e) => setOrgName(e.target.value)} className={inputCls} /></div>
            <div className="grid grid-cols-2 gap-3">
              <div><label className={labelCls}>Stale Telemetry Threshold (min)</label><input type="number" min={1} value={staleMin} onChange={(e) => setStaleMin(Number(e.target.value))} className={inputCls} /></div>
              <div><label className={labelCls}>Audit Retention Policy (days)</label><input type="number" min={30} value={retentionDays} onChange={(e) => setRetentionDays(Number(e.target.value))} className={inputCls} /></div>
            </div>
            <div><label className={labelCls}>API Base Prefix</label><input value={settings.apiBaseUrl} disabled className={`${inputCls} bg-slate-100 font-mono`} /></div>
            <div><label className={labelCls}>MQTT Telemetry Broker</label><input value={mqttBroker} onChange={(e) => setMqttBroker(e.target.value)} className={`${inputCls} font-mono`} /></div>
            <label className="flex items-center gap-2 text-xs text-slate-700">
              <input type="checkbox" checked={emailNotifications} onChange={(e) => setEmailNotifications(e.target.checked)} /> Enable email notification dispatch (when SMTP configured)
            </label>
            <button type="submit" className={btnPrimary}><Save className="h-4 w-4" /> Save Settings</button>
          </form>
        </Card>

        <Card title="Site Management" subtitle="Authorized operational facilities">
          <div className="space-y-2.5">
            {settings.sites.map((s) => (
              <div key={s.id} className="flex items-center justify-between rounded-xl border border-slate-200 p-3 text-xs">
                <div>
                  <p className="font-mono font-bold text-slate-900">{s.id} — {s.name}</p>
                  <p className="text-slate-500">{s.location}</p>
                </div>
                <StatusBadge label={s.status} />
              </div>
            ))}
          </div>
        </Card>
      </div>

      <Card title="Manufacturer-Approved Chemistry Profiles" subtitle="Read-only OEM policy thresholds">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="py-2.5 px-3">Profile ID</th>
                <th className="py-2.5 px-3">Chemistry</th>
                <th className="py-2.5 px-3">Cell V (Min / Nom / Max)</th>
                <th className="py-2.5 px-3">Temp Max (Chg / Dis)</th>
                <th className="py-2.5 px-3">Cycle Method</th>
                <th className="py-2.5 px-3">Policy Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {chemistryProfiles.map((cp) => (
                <tr key={cp.id}>
                  <td className="py-2.5 px-3 font-mono font-semibold">{cp.id}</td>
                  <td className="py-2.5 px-3"><StatusBadge label={cp.name} tone="navy" dot={false} /></td>
                  <td className="py-2.5 px-3 font-mono">{cp.minCellV}V / {cp.nominalCellV}V / {cp.maxCellV}V</td>
                  <td className="py-2.5 px-3 font-mono">{cp.maxChargeTempC}°C / {cp.maxDischargeTempC}°C</td>
                  <td className="py-2.5 px-3 text-slate-700">{cp.cycleMethod}</td>
                  <td className="py-2.5 px-3 text-slate-500">{cp.policySource}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="PostgreSQL Database Schema (24 Tables)" subtitle="Required backend relational architecture">
          <div className="flex flex-wrap gap-2">
            {POSTGRES_TABLES.map((t, idx) => (
              <span key={t} className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1 font-mono text-xs text-slate-800">
                <Database className="h-3 w-3 text-blue-600" /> {idx + 1}. {t}
              </span>
            ))}
          </div>
        </Card>

        <Card title="Backend REST API Specification" subtitle="FastAPI endpoints under /api/v1/batteries">
          <div className="space-y-2 max-h-72 overflow-y-auto pr-1">
            {API_ENDPOINTS.map((ep) => (
              <div key={`${ep.method}-${ep.path}`} className="rounded-lg border border-slate-200 bg-slate-50/70 px-3 py-2 text-xs">
                <div className="flex items-center gap-2">
                  <span className={`rounded px-1.5 py-0.5 font-mono text-[10px] font-bold ${ep.method === 'POST' ? 'bg-blue-100 text-blue-700' : ep.method === 'PUT' ? 'bg-amber-100 text-amber-700' : 'bg-emerald-100 text-emerald-700'}`}>
                    {ep.method}
                  </span>
                  <span className="font-mono font-semibold text-slate-900 break-all">{ep.path}</span>
                </div>
                <p className="mt-1 text-[11px] text-slate-500 flex items-center gap-1"><Server className="h-3 w-3 shrink-0" /> {ep.description}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
