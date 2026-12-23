import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { ArrowLeft, Zap, Thermometer, Activity, Gauge, RefreshCw, ShieldAlert, FileText } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, InfoNote, PageHeader, StatusBadge, btnSecondary, formatDateTime } from '../components/ui/Primitives';

type HistoryTab =
  | 'registration'
  | 'charging'
  | 'installation'
  | 'custody'
  | 'maintenance'
  | 'inspection'
  | 'quarantine'
  | 'condition';

export const BatteryDetailPage: React.FC = () => {
  const {
    batteries,
    selectedBatteryId,
    openBatteryProfile,
    evaluateReadiness,
    results,
    custodyMovements,
    inspections,
    holds,
    conditionSamples,
    setRoute,
  } = useApp();

  const [tab, setTab] = useState<HistoryTab>('charging');
  const battery = batteries.find((b) => b.id === selectedBatteryId) || batteries[0];
  const readiness = evaluateReadiness(battery);

  const powerW = battery.voltage !== null && battery.current !== null ? (battery.voltage * battery.current).toFixed(1) : null;

  const batResults = results.filter((r) => r.batteryId === battery.id);
  const batMovements = custodyMovements.filter((m) => m.batteryId === battery.id);
  const batInstallations = batMovements.filter((m) => m.destinationLocation === 'Installed in Drone' || m.previousLocation === 'Installed in Drone');
  const batInspections = inspections.filter((i) => i.batteryId === battery.id);
  const batHolds = holds.filter((h) => h.batteryId === battery.id);
  const batSamples = conditionSamples.filter((s) => s.batteryId === battery.id);

  return (
    <div className="space-y-5">
      <PageHeader
        title={`Battery Profile — ${battery.id}`}
        moduleTag={battery.chemistry}
        subtitle={`${battery.manufacturer} ${battery.model} · Serial: ${battery.serialNumber}`}
        actions={
          <>
            <select
              value={battery.id}
              onChange={(e) => openBatteryProfile(e.target.value)}
              className="rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm font-mono text-slate-800"
            >
              {batteries.map((b) => <option key={b.id} value={b.id}>{b.id} — {b.model.slice(0, 22)}</option>)}
            </select>
            <button onClick={() => setRoute('inventory')} className={btnSecondary}>
              <ArrowLeft className="h-4 w-4" /> Back to Inventory
            </button>
          </>
        }
      />

      {/* Readiness & Quarantine Alert Banner */}
      {readiness.category === 'Quarantined' && (
        <InfoNote tone="red">
          <strong>Quarantine Restriction Active:</strong> {readiness.reasons.join(' ')}
        </InfoNote>
      )}
      {readiness.isStale && readiness.category !== 'Quarantined' && (
        <InfoNote tone="amber">
          <strong>Stale or Missing Telemetry:</strong> Measurements are not presented as current. Last hardware source timestamp: {formatDateTime(battery.measurementTimestamp)}.
        </InfoNote>
      )}

      {/* 6.3: Six Separate Status Axes */}
      <Card title="Separated Battery Status Axes" subtitle="Identity, custody, charging, condition, maintenance restriction, and evaluated readiness are maintained independently">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            ['Identity Status', battery.identityStatus],
            ['Custody Status', battery.custodyStatus],
            ['Charging Status', battery.chargingStatus],
            ['Condition Status', battery.conditionStatus],
            ['Maintenance Restriction', battery.maintenanceRestriction],
            ['Inventory Readiness', readiness.category],
          ].map(([label, value]) => (
            <div key={label} className="rounded-xl border border-slate-200 bg-slate-50/70 p-3">
              <p className="text-[11px] font-medium text-slate-500 mb-1.5">{label}</p>
              <StatusBadge label={value} />
            </div>
          ))}
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        {/* 6.1: General Information */}
        <Card title="General Information" className="lg:col-span-2">
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-y-4 gap-x-6 text-xs">
            {[
              ['Battery Pack ID', battery.id],
              ['Serial Number', battery.serialNumber],
              ['Manufacturer', battery.manufacturer],
              ['Model', battery.model],
              ['Chemistry', `${battery.chemistry} (${battery.chemistryProfileId})`],
              ['Capacity', `${battery.nominalCapacityMah.toLocaleString()} mAh`],
              ['Cell Configuration', `${battery.cellConfiguration} (${battery.cellCount}S)`],
              ['Voltage Spec', `${battery.ratedVoltage}V nom / ${battery.maxRatedVoltage}V max`],
              ['Owner / Dept', `${battery.ownerOrganization} · ${battery.department}`],
              ['Site ID', battery.siteId],
              ['Current Location', battery.currentLocation + (battery.equipmentId ? ` (${battery.equipmentId})` : '')],
              ['Current Custodian', battery.currentCustodian],
              ['Compatible Equipment', battery.compatibleEquipmentRef],
              ['Compatible Charger', battery.compatibleChargerRef],
              ['Registration Date', `${battery.registrationDate} (${battery.registrationStatus})`],
            ].map(([k, v]) => (
              <div key={k}>
                <p className="text-slate-500 font-medium">{k}</p>
                <p className="text-slate-900 font-semibold mt-0.5">{v}</p>
              </div>
            ))}
          </div>
          {battery.datasheetName && (
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center gap-2 text-xs text-blue-600 font-medium">
              <FileText className="h-4 w-4" /> Datasheet: {battery.datasheetName}
            </div>
          )}
        </Card>

        {/* QR Asset Card */}
        <Card title="QR Identity Label">
          <div className="flex flex-col items-center text-center space-y-3">
            <div className="rounded-xl border border-slate-200 p-4 bg-white">
              <QRCodeSVG value={JSON.stringify({ id: battery.id, sn: battery.serialNumber, site: battery.siteId })} size={140} />
            </div>
            <p className="font-mono font-bold text-slate-900 text-sm">{battery.id}</p>
            <p className="text-xs text-slate-500">Registered by {battery.registeredBy}</p>
          </div>
        </Card>
      </div>

      {/* 6.2: Verified Electrical Measurements */}
      <Card title="Battery Electrical Measurements" subtitle="Values displayed only when reported by verified hardware; missing values marked Unknown">
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-3">
          {[
            { label: 'Pack Voltage', val: battery.voltage !== null ? `${battery.voltage.toFixed(1)} V` : 'Unknown', icon: Zap },
            { label: 'Current', val: battery.current !== null ? `${battery.current.toFixed(1)} A` : 'Unknown', icon: Activity },
            { label: 'Power (Calc)', val: powerW !== null ? `${powerW} W` : 'Unknown', icon: Gauge },
            { label: 'Temperature', val: battery.temperature !== null ? `${battery.temperature.toFixed(1)} °C` : 'Unknown', icon: Thermometer },
            { label: 'SoC / SoH', val: `${battery.soc !== null ? `${battery.soc}%` : 'Unk'} / ${battery.soh !== null ? `${battery.soh}%` : 'Unk'}`, icon: RefreshCw },
            { label: 'Cycle Count', val: `${battery.cycleCount} cycles`, icon: ShieldAlert },
          ].map((m) => (
            <div key={m.label} className="rounded-xl border border-slate-200 p-3.5 bg-white">
              <div className="flex items-center justify-between text-slate-400 mb-1">
                <span className="text-[11px] font-medium text-slate-500">{m.label}</span>
                <m.icon className="h-4 w-4" />
              </div>
              <p className={`text-base font-bold tabular-nums ${m.val.includes('Unknown') ? 'text-slate-400' : 'text-slate-900'}`}>
                {m.val}
              </p>
            </div>
          ))}
        </div>

        {/* Individual Cell Voltages */}
        {battery.cellVoltages && battery.cellVoltages.length > 0 && (
          <div className="mt-4">
            <p className="text-xs font-semibold text-slate-700 mb-2">Individual Cell Voltages (V)</p>
            <div className="grid grid-cols-3 sm:grid-cols-6 lg:grid-cols-12 gap-2">
              {battery.cellVoltages.map((cv, idx) => {
                const low = cv < 3.9 && battery.chemistry === 'Li-Ion' && battery.soc === 100;
                return (
                  <div
                    key={idx}
                    className={`rounded-lg border px-2 py-2 text-center font-mono text-xs ${
                      low ? 'border-red-300 bg-red-50 text-red-700 font-bold' : 'border-slate-200 bg-slate-50 text-slate-800'
                    }`}
                  >
                    <span className="block text-[10px] text-slate-400">C{idx + 1}</span>
                    {cv.toFixed(2)}V
                  </div>
                );
              })}
            </div>
          </div>
        )}

        <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-1 sm:grid-cols-4 gap-3 text-[11px] text-slate-600">
          <div><span className="font-semibold text-slate-700">Fault Code:</span> {battery.faultCode || 'None'}</div>
          <div><span className="font-semibold text-slate-700">Data Source:</span> {battery.dataSource || 'Unknown'} ({battery.dataSourceId || 'N/A'})</div>
          <div><span className="font-semibold text-slate-700">Source Timestamp:</span> {formatDateTime(battery.measurementTimestamp)}</div>
          <div><span className="font-semibold text-slate-700">Server Receipt:</span> {formatDateTime(battery.serverReceiptTimestamp)}</div>
        </div>
      </Card>

      {/* 6.4: Lifecycle History Tabs */}
      <Card title="Lifecycle History" subtitle="Complete independent historical records" bodyClassName="p-0">
        <div className="flex overflow-x-auto border-b border-slate-200 bg-slate-50 px-3 pt-2 gap-1">
          {[
            ['registration', 'Registration'],
            ['charging', `Charging (${batResults.length})`],
            ['installation', `Drone Install/Removal (${batInstallations.length})`],
            ['custody', `Custody Transfers (${batMovements.length})`],
            ['inspection', `Inspections (${batInspections.length})`],
            ['quarantine', `Quarantine (${batHolds.length})`],
            ['condition', `Condition Samples (${batSamples.length})`],
          ].map(([id, label]) => (
            <button
              key={id}
              onClick={() => setTab(id as HistoryTab)}
              className={`shrink-0 rounded-t-lg px-3.5 py-2 text-xs font-medium border-b-2 transition-colors cursor-pointer ${
                tab === id
                  ? 'border-blue-600 bg-white text-blue-600'
                  : 'border-transparent text-slate-600 hover:text-slate-900'
              }`}
            >
              {label}
            </button>
          ))}
        </div>

        <div className="p-5 overflow-x-auto">
          {tab === 'registration' && (
            <div className="text-xs space-y-2 text-slate-700">
              <p><strong>Registered Date:</strong> {battery.registrationDate}</p>
              <p><strong>Registered By:</strong> {battery.registeredBy}</p>
              <p><strong>Status:</strong> {battery.registrationStatus}</p>
              <p><strong>Remarks:</strong> {battery.remarks}</p>
            </div>
          )}

          {tab === 'charging' && (
            batResults.length === 0 ? <p className="text-xs text-slate-500">No charging history recorded yet.</p> : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Session</th>
                    <th className="py-2 pr-3">Charger / Bay</th>
                    <th className="py-2 pr-3">End Time</th>
                    <th className="py-2 pr-3">Outcome</th>
                    <th className="py-2 pr-3">Cycle ID</th>
                    <th className="py-2">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batResults.map((r) => (
                    <tr key={r.id}>
                      <td className="py-2.5 pr-3 font-mono font-medium">{r.sessionId}</td>
                      <td className="py-2.5 pr-3">{r.chargerId} / {r.bayId}</td>
                      <td className="py-2.5 pr-3">{formatDateTime(r.endTime)}</td>
                      <td className="py-2.5 pr-3"><StatusBadge label={r.outcome} /></td>
                      <td className="py-2.5 pr-3 font-mono">{r.cycleId}</td>
                      <td className="py-2.5"><StatusBadge label={r.verificationStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {(tab === 'custody' || tab === 'installation') && (
            (tab === 'custody' ? batMovements : batInstallations).length === 0 ? (
              <p className="text-xs text-slate-500">No matching movement records.</p>
            ) : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Movement ID</th>
                    <th className="py-2 pr-3">From → To</th>
                    <th className="py-2 pr-3">Custodian</th>
                    <th className="py-2 pr-3">Authorized By</th>
                    <th className="py-2">Timestamp</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {(tab === 'custody' ? batMovements : batInstallations).map((m) => (
                    <tr key={m.id}>
                      <td className="py-2.5 pr-3 font-mono font-medium">{m.id}</td>
                      <td className="py-2.5 pr-3">{m.previousLocation} → <strong>{m.destinationLocation}</strong> {m.equipmentId ? `(${m.equipmentId})` : ''}</td>
                      <td className="py-2.5 pr-3">{m.previousCustodian} → {m.newCustodian}</td>
                      <td className="py-2.5 pr-3">{m.authorizedBy}</td>
                      <td className="py-2.5">{formatDateTime(m.timestamp)}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}

          {tab === 'inspection' && (
            batInspections.length === 0 ? <p className="text-xs text-slate-500">No inspection records.</p> : (
              <div className="space-y-3">
                {batInspections.map((i) => (
                  <div key={i.id} className="rounded-xl border border-slate-200 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-semibold">{i.id} · {i.inspectionDate}</span>
                      <StatusBadge label={i.disposition} />
                    </div>
                    <p className="text-slate-600">Technician: {i.technician} · Physical: {i.physicalCondition} · Electrical: {i.electricalCheck}</p>
                    <p className="text-slate-700">{i.identifiedFaults} — {i.correctiveActions}</p>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'quarantine' && (
            batHolds.length === 0 ? <p className="text-xs text-slate-500">No quarantine holds recorded for this battery.</p> : (
              <div className="space-y-3">
                {batHolds.map((h) => (
                  <div key={h.id} className="rounded-xl border border-red-200 bg-red-50/40 p-3 text-xs space-y-1">
                    <div className="flex items-center justify-between">
                      <span className="font-mono font-bold text-red-800">{h.id} · {h.faultCategory}</span>
                      <StatusBadge label={h.holdStatus} />
                    </div>
                    <p className="text-slate-700">{h.faultDescription}</p>
                    <p className="text-slate-500">Recorded by {h.recordedBy} on {formatDateTime(h.recordedTimestamp)}</p>
                  </div>
                ))}
              </div>
            )
          )}

          {tab === 'condition' && (
            batSamples.length === 0 ? <p className="text-xs text-slate-500">No historical condition samples logged.</p> : (
              <table className="w-full text-left text-xs">
                <thead className="border-b border-slate-200 text-slate-500">
                  <tr>
                    <th className="py-2 pr-3">Timestamp</th>
                    <th className="py-2 pr-3">Voltage</th>
                    <th className="py-2 pr-3">Current</th>
                    <th className="py-2 pr-3">Temp</th>
                    <th className="py-2 pr-3">SoC</th>
                    <th className="py-2 pr-3">Source</th>
                    <th className="py-2">Verification</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-100">
                  {batSamples.map((s) => (
                    <tr key={s.id}>
                      <td className="py-2.5 pr-3">{formatDateTime(s.measurementTimestamp)}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.voltage !== null ? `${s.voltage}V` : 'Unknown'}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.current !== null ? `${s.current}A` : 'Unknown'}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.temperature !== null ? `${s.temperature}°C` : 'Unknown'}</td>
                      <td className="py-2.5 pr-3 font-mono">{s.soc !== null ? `${s.soc}%` : 'Unknown'}</td>
                      <td className="py-2.5 pr-3">{s.hardwareId}</td>
                      <td className="py-2.5"><StatusBadge label={s.verificationStatus} /></td>
                    </tr>
                  ))}
                </tbody>
              </table>
            )
          )}
        </div>
      </Card>
    </div>
  );
};
