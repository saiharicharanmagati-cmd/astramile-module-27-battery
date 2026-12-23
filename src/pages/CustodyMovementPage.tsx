import React, { useState } from 'react';
import { ArrowLeftRight, Plane, Package, Zap, Wrench, Search, ShieldAlert } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  InfoNote,
  PageHeader,
  StatusBadge,
  btnPrimary,
  formatDateTime,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { LocationCategory } from '../types';

const LOCATIONS: LocationCategory[] = [
  'Battery Storage',
  'Installed in Drone',
  'Charging Station',
  'Maintenance Facility',
  'Inspection Area',
  'Quarantine Location',
];

export const CustodyMovementPage: React.FC = () => {
  const { batteries, custodyMovements, recordCustodyMovement, openBatteryProfile, currentUser } = useApp();

  const [batteryId, setBatteryId] = useState(batteries[0]?.id || '');
  const [destinationLocation, setDestinationLocation] = useState<LocationCategory>('Installed in Drone');
  const [newCustodian, setNewCustodian] = useState('Rohan Desai');
  const [equipmentId, setEquipmentId] = useState('DRN-X8-005');
  const [reason, setReason] = useState('');
  const [authorizedBy, setAuthorizedBy] = useState(currentUser?.name || 'Rohan Desai');
  const [remarks, setRemarks] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const selectedBat = batteries.find((b) => b.id === batteryId);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = recordCustodyMovement({
      batteryId,
      newCustodian,
      destinationLocation,
      equipmentId: destinationLocation === 'Installed in Drone' ? equipmentId : undefined,
      reason: reason || 'Authorized operational transfer',
      authorizedBy,
      remarks,
    });
    setFeedback(res);
    if (res.ok) {
      setReason('');
      setRemarks('');
    }
  };

  const icons: Record<LocationCategory, React.FC<{ className?: string }>> = {
    'Battery Storage': Package,
    'Installed in Drone': Plane,
    'Charging Station': Zap,
    'Maintenance Facility': Wrench,
    'Inspection Area': Search,
    'Quarantine Location': ShieldAlert,
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Battery Custody & Movement"
        moduleTag="MODULE 27.02"
        subtitle="Track battery location, responsible custodian, drone installation/removal, and prevent conflicting custody records."
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* 6 Location Category Cards */}
      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {LOCATIONS.map((loc) => {
          const Icon = icons[loc];
          const count = batteries.filter((b) => b.currentLocation === loc).length;
          return (
            <Card key={loc} bodyClassName="p-3.5">
              <div className="flex items-center justify-between">
                <Icon className="h-4 w-4 text-blue-600" />
                <span className="text-xl font-bold text-slate-900 tabular-nums">{count}</span>
              </div>
              <p className="mt-2 text-xs font-medium text-slate-600 truncate">{loc}</p>
            </Card>
          );
        })}
      </div>

      <InfoNote>
        <strong>Movement Conflict Validation:</strong> A battery cannot be installed in a drone while actively charging or under an active quarantine hold. Quarantine is enforced as an independent restriction, not merely a physical location.
      </InfoNote>

      <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">
        {/* Transfer Form */}
        <Card title="Custody Transfer Form" subtitle="Record movement, drone assignment, or return" className="lg:col-span-2">
          <form onSubmit={handleSubmit} className="space-y-3.5">
            <div>
              <label className={labelCls}>Battery Pack ID</label>
              <select value={batteryId} onChange={(e) => setBatteryId(e.target.value)} className={inputCls}>
                {batteries.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.id} ({b.currentLocation}{b.maintenanceRestriction === 'Quarantined' ? ' · QUARANTINED' : ''})
                  </option>
                ))}
              </select>
            </div>
            {selectedBat && (
              <div className="rounded-lg bg-slate-50 border border-slate-200 px-3 py-2 text-xs text-slate-600">
                Current: <strong>{selectedBat.currentLocation}</strong> · Custodian: <strong>{selectedBat.currentCustodian}</strong>
                {selectedBat.maintenanceRestriction !== 'None' && (
                  <div className="mt-1"><StatusBadge label={selectedBat.maintenanceRestriction} /></div>
                )}
              </div>
            )}
            <div>
              <label className={labelCls}>Destination Location</label>
              <select value={destinationLocation} onChange={(e) => setDestinationLocation(e.target.value as LocationCategory)} className={inputCls}>
                {LOCATIONS.map((loc) => <option key={loc} value={loc}>{loc}</option>)}
              </select>
            </div>
            {destinationLocation === 'Installed in Drone' && (
              <div>
                <label className={labelCls}>Target Drone / Equipment ID</label>
                <input required value={equipmentId} onChange={(e) => setEquipmentId(e.target.value)} className={inputCls} />
              </div>
            )}
            <div>
              <label className={labelCls}>New Custodian</label>
              <input required value={newCustodian} onChange={(e) => setNewCustodian(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Transfer Reason</label>
              <input required value={reason} onChange={(e) => setReason(e.target.value)} placeholder="e.g., Pre-sortie installation" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Authorized By</label>
              <input required value={authorizedBy} onChange={(e) => setAuthorizedBy(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Remarks</label>
              <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Optional transfer notes" className={inputCls} />
            </div>
            <button type="submit" className={`${btnPrimary} w-full`}>
              <ArrowLeftRight className="h-4 w-4" /> Record Custody Transfer
            </button>
          </form>
        </Card>

        {/* Movement History Table */}
        <Card title="Movement History" subtitle="Immutable chronological custody ledger" className="lg:col-span-3" bodyClassName="p-0">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
                <tr>
                  <th className="px-4 py-3">Movement</th>
                  <th className="px-3 py-3">Battery</th>
                  <th className="px-3 py-3">Location Transfer</th>
                  <th className="px-3 py-3">Custodian</th>
                  <th className="px-3 py-3">Authorized</th>
                  <th className="px-4 py-3">Time</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {custodyMovements.map((m) => (
                  <tr key={m.id} className="hover:bg-slate-50">
                    <td className="px-4 py-3 font-mono font-medium text-slate-800">{m.id}</td>
                    <td className="px-3 py-3 font-mono">
                      <button onClick={() => openBatteryProfile(m.batteryId)} className="text-blue-600 hover:underline font-semibold">
                        {m.batteryId}
                      </button>
                    </td>
                    <td className="px-3 py-3 text-slate-700">
                      {m.previousLocation} → <span className="font-semibold text-slate-900">{m.destinationLocation}</span>
                      {m.equipmentId && <span className="ml-1 font-mono text-[10px] text-blue-600">({m.equipmentId})</span>}
                    </td>
                    <td className="px-3 py-3 text-slate-600">{m.newCustodian}</td>
                    <td className="px-3 py-3 text-slate-600">{m.authorizedBy}</td>
                    <td className="px-4 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(m.timestamp)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </Card>
      </div>
    </div>
  );
};
