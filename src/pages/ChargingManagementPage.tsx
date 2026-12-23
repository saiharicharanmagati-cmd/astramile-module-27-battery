import React, { useState } from 'react';
import { Zap, PlayCircle, CheckCircle2, AlertTriangle } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  InfoNote,
  Modal,
  PageHeader,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  formatDateTime,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { ChargeSession, ChargingOutcome } from '../types';

export const ChargingManagementPage: React.FC<{ mode?: 'management' | 'sessions' }> = ({ mode = 'management' }) => {
  const {
    batteries,
    stations,
    bays,
    hardware,
    sessions,
    startChargeSession,
    submitChargeResult,
    openBatteryProfile,
  } = useApp();

  const [batteryId, setBatteryId] = useState(batteries.find((b) => b.custodyStatus === 'In Storage')?.id || batteries[0]?.id || '');
  const [stationId, setStationId] = useState(stations[0]?.id || '');
  const [bayId, setBayId] = useState(bays.find((by) => by.status === 'Available')?.id || bays[0]?.id || '');
  const [hardwareObservation, setHardwareObservation] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Result modal state
  const [closingSession, setClosingSession] = useState<ChargeSession | null>(null);
  const [outcome, setOutcome] = useState<ChargingOutcome>('Completed');
  const [finalVoltage, setFinalVoltage] = useState('51.4');
  const [finalCurrent, setFinalCurrent] = useState('0.2');
  const [temperature, setTemperature] = useState('29.5');
  const [reportedSoc, setReportedSoc] = useState('98');
  const [reportedSoh, setReportedSoh] = useState('96');
  const [measuredState, setMeasuredState] = useState('Full – Balanced');
  const [receiptId, setReceiptId] = useState(`RCPT-${Math.floor(91000 + Math.random() * 8999)}`);
  const [incrementCycle, setIncrementCycle] = useState(false);

  const selectedBay = bays.find((by) => by.id === bayId);
  const activeSessions = sessions.filter((s) => s.status === 'Active');

  const handleStart = (e: React.FormEvent) => {
    e.preventDefault();
    const res = startChargeSession({
      batteryId,
      stationId: selectedBay?.stationId || stationId,
      bayId,
      chargerId: selectedBay?.chargerId || 'UNKNOWN-CHG',
      hardwareObservation,
    });
    setFeedback(res);
    if (res.ok) setHardwareObservation('');
  };

  const handleRecordResult = (e: React.FormEvent) => {
    e.preventDefault();
    if (!closingSession) return;
    const res = submitChargeResult({
      sessionId: closingSession.id,
      outcome,
      finalVoltage: finalVoltage ? Number(finalVoltage) : null,
      finalCurrent: finalCurrent ? Number(finalCurrent) : null,
      temperature: temperature ? Number(temperature) : null,
      reportedSoc: reportedSoc ? Number(reportedSoc) : null,
      reportedSoh: reportedSoh ? Number(reportedSoh) : null,
      measuredState,
      receiptId,
      evidenceRef: `EV-${closingSession.id}.json`,
      incrementCycle,
    });
    setFeedback(res);
    setClosingSession(null);
    setReceiptId(`RCPT-${Math.floor(91000 + Math.random() * 8999)}`);
  };

  const chargers = hardware.filter((h) => h.category === 'Smart Charger');

  return (
    <div className="space-y-5">
      <PageHeader
        title={mode === 'sessions' ? 'Charging Sessions' : 'Charging Management'}
        moduleTag="MODULE 27.03"
        subtitle="Start verified charging sessions, monitor live bay telemetry, enforce unique bay & battery locks, and submit charging results."
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <InfoNote>
        A charging session must NOT automatically count as one complete electrochemical cycle. Repeated charger receipts are deduplicated automatically; Failed or Inconsistent results trigger quarantine per policy.
      </InfoNote>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* Session Registration Form */}
        <Card title="Start Charging Session" subtitle="Associates battery, bay & authenticated charger">
          <form onSubmit={handleStart} className="space-y-3.5">
            <div>
              <label className={labelCls}>Battery Pack ID</label>
              <select value={batteryId} onChange={(e) => setBatteryId(e.target.value)} className={inputCls}>
                {batteries.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} — {b.custodyStatus}{b.maintenanceRestriction === 'Quarantined' ? ' (QUARANTINED)' : ''}
                  </option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Charging Station</label>
              <select value={stationId} onChange={(e) => setStationId(e.target.value)} className={inputCls}>
                {stations.map((s) => (
                  <option key={s.id} value={s.id}>{s.id} — {s.name}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Charging Bay</label>
              <select value={bayId} onChange={(e) => setBayId(e.target.value)} className={inputCls}>
                {bays.map((by) => (
                  <option key={by.id} value={by.id}>
                    {by.id} ({by.chargerId}) — {by.status}
                  </option>
                ))}
              </select>
            </div>
            <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
              Paired Charger: <strong className="font-mono">{selectedBay?.chargerId}</strong>{' '}
              {chargers.find((c) => c.id === selectedBay?.chargerId)?.authenticated ? (
                <StatusBadge label="Authenticated" tone="green" />
              ) : (
                <StatusBadge label="Unverified" tone="red" />
              )}
            </div>
            <div>
              <label className={labelCls}>Hardware Observation</label>
              <input
                value={hardwareObservation}
                onChange={(e) => setHardwareObservation(e.target.value)}
                placeholder="e.g., Balance lead connected, thermal probe OK"
                className={inputCls}
              />
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>
              <PlayCircle className="h-4 w-4" /> Register &amp; Start Session
            </button>
          </form>
        </Card>

        {/* Active Charging Screen */}
        <Card
          title={`Active Charging Sessions (${activeSessions.length})`}
          subtitle="Measurements displayed only as reported by connected hardware"
          className="lg:col-span-2"
        >
          {activeSessions.length === 0 ? (
            <p className="text-sm text-slate-500 py-8 text-center">No active charging sessions right now.</p>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {activeSessions.map((ses) => (
                <div key={ses.id} className="rounded-xl border border-blue-200 bg-blue-50/30 p-4 space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="flex items-center gap-2">
                        <Zap className="h-4 w-4 text-blue-600" />
                        <span className="font-mono text-sm font-bold text-slate-900">{ses.id}</span>
                      </div>
                      <button onClick={() => openBatteryProfile(ses.batteryId)} className="mt-0.5 font-mono text-xs font-semibold text-blue-600 hover:underline">
                        {ses.batteryId}
                      </button>
                    </div>
                    <StatusBadge label="Charging" tone="blue" />
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-xs">
                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <span className="text-slate-500 block">Bay / Charger</span>
                      <span className="font-mono font-semibold text-slate-900">{ses.bayId} · {ses.chargerId}</span>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <span className="text-slate-500 block">Reported SoC</span>
                      <span className="font-mono font-bold text-blue-700">{ses.reportedSoc !== null ? `${ses.reportedSoc}%` : 'Unknown'}</span>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <span className="text-slate-500 block">Voltage / Current</span>
                      <span className="font-mono font-semibold text-slate-900">
                        {ses.reportedVoltage !== null ? `${ses.reportedVoltage}V` : 'Unk'} / {ses.reportedCurrent !== null ? `${ses.reportedCurrent}A` : 'Unk'}
                      </span>
                    </div>
                    <div className="rounded-lg bg-white border border-slate-200 p-2">
                      <span className="text-slate-500 block">Temperature</span>
                      <span className="font-mono font-semibold text-slate-900">{ses.reportedTemperature !== null ? `${ses.reportedTemperature}°C` : 'Unknown'}</span>
                    </div>
                  </div>

                  {/* SoC Progress Bar */}
                  {ses.reportedSoc !== null && (
                    <div className="h-2 w-full rounded-full bg-slate-200 overflow-hidden">
                      <div className="h-full bg-blue-600 transition-all" style={{ width: `${Math.min(100, ses.reportedSoc)}%` }} />
                    </div>
                  )}

                  <div className="text-[11px] text-slate-500 flex items-center justify-between">
                    <span>Started: {formatDateTime(ses.startTime)}</span>
                    <span>Updated: {formatDateTime(ses.lastUpdatedTime)}</span>
                  </div>

                  <button
                    onClick={() => {
                      setClosingSession(ses);
                      setOutcome('Completed');
                      setFinalVoltage(ses.reportedVoltage ? String((ses.reportedVoltage + 2.5).toFixed(1)) : '51.2');
                      setReportedSoc('98');
                    }}
                    className={`${btnSecondary} w-full text-xs`}
                  >
                    <CheckCircle2 className="h-3.5 w-3.5 text-emerald-600" /> Record Charging Result
                  </button>
                </div>
              ))}
            </div>
          )}
        </Card>
      </div>

      {/* Record Charging Result Modal */}
      <Modal open={!!closingSession} title={`Submit Charging Result — ${closingSession?.id}`} onClose={() => setClosingSession(null)} maxWidth="max-w-lg">
        <form onSubmit={handleRecordResult} className="space-y-4">
          <div className="rounded-lg bg-slate-50 border border-slate-200 p-3 text-xs text-slate-600">
            Battery: <strong className="font-mono">{closingSession?.batteryId}</strong> · Bay: <strong>{closingSession?.bayId}</strong> · Cycle ID: <strong className="font-mono">{closingSession?.cycleId}</strong>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Hardware Outcome</label>
              <select value={outcome} onChange={(e) => setOutcome(e.target.value as ChargingOutcome)} className={inputCls}>
                <option value="Completed">Completed</option>
                <option value="Failed">Failed</option>
                <option value="Interrupted">Interrupted</option>
                <option value="Unknown">Unknown</option>
                <option value="Inconsistent">Inconsistent</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Charger Receipt ID</label>
              <input required value={receiptId} onChange={(e) => setReceiptId(e.target.value)} className={`${inputCls} font-mono`} />
              <p className="text-[10px] text-slate-400 mt-0.5">Tip: enter <code>RCPT-90881</code> to test dedup guard.</p>
            </div>
            <div>
              <label className={labelCls}>Final Voltage (V)</label>
              <input type="number" step="0.1" value={finalVoltage} onChange={(e) => setFinalVoltage(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Final Current (A)</label>
              <input type="number" step="0.1" value={finalCurrent} onChange={(e) => setFinalCurrent(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Temperature (°C)</label>
              <input type="number" step="0.1" value={temperature} onChange={(e) => setTemperature(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Reported SoC (%) / SoH (%)</label>
              <div className="flex gap-2">
                <input type="number" value={reportedSoc} onChange={(e) => setReportedSoc(e.target.value)} placeholder="SoC" className={inputCls} />
                <input type="number" value={reportedSoh} onChange={(e) => setReportedSoh(e.target.value)} placeholder="SoH" className={inputCls} />
              </div>
            </div>
          </div>
          <div>
            <label className={labelCls}>Measured Battery State</label>
            <input value={measuredState} onChange={(e) => setMeasuredState(e.target.value)} className={inputCls} />
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700 cursor-pointer">
            <input type="checkbox" checked={incrementCycle} onChange={(e) => setIncrementCycle(e.target.checked)} className="rounded border-slate-300" />
            Increment electrochemical cycle count per approved Ah-throughput method (NOT automatic)
          </label>
          {(outcome === 'Failed' || outcome === 'Inconsistent') && (
            <div className="flex items-center gap-2 rounded-lg bg-red-50 border border-red-200 p-2.5 text-xs text-red-700">
              <AlertTriangle className="h-4 w-4 shrink-0" /> This outcome will automatically place the battery under Quarantine Hold.
            </div>
          )}
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setClosingSession(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}>Submit Verified Result</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
