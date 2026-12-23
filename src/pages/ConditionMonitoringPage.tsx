import React, { useState } from 'react';
import { ResponsiveContainer, LineChart, Line, XAxis, YAxis, Tooltip, CartesianGrid, Legend } from 'recharts';
import { useApp } from '../store/useAppStore';
import { Card, InfoNote, PageHeader, StatusBadge, formatDateTime, inputCls } from '../components/ui/Primitives';

export const ConditionMonitoringPage: React.FC = () => {
  const { batteries, conditionSamples, evaluateReadiness, openBatteryProfile } = useApp();
  const [selectedId, setSelectedId] = useState('ALL');

  const filteredSamples = selectedId === 'ALL' ? conditionSamples : conditionSamples.filter((s) => s.batteryId === selectedId);
  const chartData = filteredSamples.map((s) => ({
    time: new Date(s.measurementTimestamp).toLocaleTimeString('en-IN', { hour: '2-digit', minute: '2-digit' }),
    voltage: s.voltage,
    current: s.current,
    temp: s.temperature,
    soc: s.soc,
    soh: s.soh,
  }));

  const staleCount = batteries.filter((b) => evaluateReadiness(b).isStale).length;
  const missingCount = batteries.filter((b) => b.voltage === null || b.current === null || b.temperature === null || b.soc === null).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Battery Condition Monitoring"
        moduleTag="TELEMETRY"
        subtitle="Voltage, current, temperature, SoC, SoH, fault codes, source timestamps, and stale/missing telemetry identification."
        actions={
          <select value={selectedId} onChange={(e) => setSelectedId(e.target.value)} className={`${inputCls} w-52 font-mono`}>
            <option value="ALL">All Batteries (Combined)</option>
            {batteries.map((b) => <option key={b.id} value={b.id}>{b.id}</option>)}
          </select>
        }
      />

      {(staleCount > 0 || missingCount > 0) && (
        <InfoNote tone="amber">
          <strong>Data Integrity Watch:</strong> {staleCount} pack(s) have stale measurements (&gt;15 min old) and {missingCount} pack(s) have missing sensor values. Missing measurements are explicitly reported as <strong>Unknown</strong>.
        </InfoNote>
      )}

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-4">
        <Card title="Voltage &amp; Current History" subtitle="Source-verified samples">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="voltage" name="Voltage (V)" stroke="#2563eb" strokeWidth={2} connectNulls={false} />
                <Line type="monotone" dataKey="current" name="Current (A)" stroke="#10b981" strokeWidth={2} connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="Temperature, SoC &amp; SoH History" subtitle="Thermal &amp; state-of-health trends">
          <div className="h-60">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={chartData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="time" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Line type="monotone" dataKey="temp" name="Temp (°C)" stroke="#ef4444" strokeWidth={2} connectNulls={false} />
                <Line type="monotone" dataKey="soc" name="SoC (%)" stroke="#0ea5e9" strokeWidth={2} connectNulls={false} />
                <Line type="monotone" dataKey="soh" name="SoH (%)" stroke="#6366f1" strokeWidth={2} connectNulls={false} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      <Card title="Measurement Source Ledger" subtitle="Preserves original hardware timestamp separately from server receipt timestamp" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[950px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Battery ID</th>
                <th className="px-3 py-3">V / A / °C</th>
                <th className="px-3 py-3">SoC / SoH</th>
                <th className="px-3 py-3">Cycles / Fault</th>
                <th className="px-3 py-3">Source Hardware</th>
                <th className="px-3 py-3">Source Time</th>
                <th className="px-3 py-3">Server Receipt</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredSamples.map((s) => (
                <tr key={s.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono">
                    <button onClick={() => openBatteryProfile(s.batteryId)} className="text-blue-600 hover:underline font-semibold">
                      {s.batteryId}
                    </button>
                  </td>
                  <td className="px-3 py-3 font-mono">
                    {s.voltage ?? 'Unk'}V · {s.current ?? 'Unk'}A · {s.temperature ?? 'Unk'}°C
                  </td>
                  <td className="px-3 py-3 font-mono">{s.soc ?? 'Unk'}% / {s.soh ?? 'Unk'}%</td>
                  <td className="px-3 py-3">{s.cycleCount} · {s.faultCode ? <span className="font-mono text-red-600">{s.faultCode}</span> : 'None'}</td>
                  <td className="px-3 py-3">{s.sourceHardware} <span className="font-mono text-slate-400">({s.hardwareId})</span></td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDateTime(s.measurementTimestamp)}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDateTime(s.serverReceiptTimestamp)}</td>
                  <td className="px-4 py-3"><StatusBadge label={s.verificationStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
