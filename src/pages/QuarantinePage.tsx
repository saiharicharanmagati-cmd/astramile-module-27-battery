import React, { useState } from 'react';
import { ShieldAlert, ShieldCheck } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  InfoNote,
  Modal,
  PageHeader,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  formatDateTime,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { MaintenanceDisposition, QuarantineHold, QuarantineReason } from '../types';

const REASONS: QuarantineReason[] = [
  'Failed Charging Result',
  'Inconsistent Measurements',
  'Physical Damage',
  'Abnormal Battery Condition',
  'Compatibility Uncertainty',
  'Unresolved Maintenance Issue',
  'Conflicting Hardware Records',
];

const DISPOSITIONS: MaintenanceDisposition[] = [
  'Accepted After Inspection',
  'Additional Inspection Required',
  'Maintenance Required',
  'Remain Quarantined',
  'Retire or Dispose',
];

export const QuarantinePage: React.FC = () => {
  const { batteries, holds, createQuarantineHold, releaseQuarantineHold, openBatteryProfile, hasPermission } = useApp();

  const [batteryId, setBatteryId] = useState(batteries[0]?.id || '');
  const [faultCategory, setFaultCategory] = useState<QuarantineReason>('Physical Damage');
  const [faultDescription, setFaultDescription] = useState('');
  const [evidenceRef, setEvidenceRef] = useState('');
  const [restrictionType, setRestrictionType] = useState<QuarantineHold['restrictionType']>('Hard Hold - No Issue/Charge');
  const [assignedTechnician, setAssignedTechnician] = useState('Karthik Sharma');
  const [technicianRemarks, setTechnicianRemarks] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  // Release workflow modal
  const [releasingHold, setReleasingHold] = useState<QuarantineHold | null>(null);
  const [inspectionReport, setInspectionReport] = useState('RPT-INS-CLEAR-2026.pdf');
  const [decision, setDecision] = useState<MaintenanceDisposition>('Accepted After Inspection');
  const [releaseRemarks, setReleaseRemarks] = useState('');

  const handleQuarantine = (e: React.FormEvent) => {
    e.preventDefault();
    const res = createQuarantineHold({
      batteryId,
      faultCategory,
      faultDescription: faultDescription || `${faultCategory} reported.`,
      evidenceRef,
      restrictionType,
      assignedTechnician,
      technicianRemarks,
    });
    setFeedback(res);
    if (res.ok) {
      setFaultDescription('');
      setTechnicianRemarks('');
    }
  };

  const handleRelease = (e: React.FormEvent) => {
    e.preventDefault();
    if (!releasingHold) return;
    const res = releaseQuarantineHold({
      holdId: releasingHold.id,
      inspectionReport,
      decision,
      remarks: releaseRemarks,
    });
    setFeedback(res);
    setReleasingHold(null);
    setReleaseRemarks('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Battery Quarantine Management"
        moduleTag="MODULE 27.05"
        subtitle="Restrict faulty or questionable packs, assign technicians, document evidence, and execute authorized release workflows."
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <InfoNote tone="red">
        <strong>Safety Override Rule:</strong> A quarantined battery MUST NOT become available simply because its charger reports 100% SoC. Only designated Maintenance Authority or Administrator roles can approve quarantine release.
      </InfoNote>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-5">
        <Card title="Register Quarantine Hold" subtitle="Immediately restricts battery issue and charging">
          <form onSubmit={handleQuarantine} className="space-y-3.5">
            <div>
              <label className={labelCls}>Battery Pack ID</label>
              <select value={batteryId} onChange={(e) => setBatteryId(e.target.value)} className={inputCls}>
                {batteries.map((b) => <option key={b.id} value={b.id}>{b.id} — {b.model.slice(0, 22)}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Fault Category</label>
              <select value={faultCategory} onChange={(e) => setFaultCategory(e.target.value as QuarantineReason)} className={inputCls}>
                {REASONS.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Restriction Type</label>
              <select value={restrictionType} onChange={(e) => setRestrictionType(e.target.value as QuarantineHold['restrictionType'])} className={inputCls}>
                <option value="Hard Hold - No Issue/Charge">Hard Hold - No Issue/Charge</option>
                <option value="Restricted - Inspection Only">Restricted - Inspection Only</option>
                <option value="Soft Hold - Review">Soft Hold - Review</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Fault Description *</label>
              <textarea required rows={3} value={faultDescription} onChange={(e) => setFaultDescription(e.target.value)} placeholder="Describe abnormality, cell delta, swelling, or fault code..." className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Evidence Reference</label>
              <input value={evidenceRef} onChange={(e) => setEvidenceRef(e.target.value)} placeholder="e.g., EV-THERMAL-01.jpg" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Assigned Technician</label>
              <input value={assignedTechnician} onChange={(e) => setAssignedTechnician(e.target.value)} className={inputCls} />
            </div>
            <button type="submit" className={`${btnDanger} w-full`}>
              <ShieldAlert className="h-4 w-4" /> Place Quarantine Hold
            </button>
          </form>
        </Card>

        <Card title={`Quarantine Hold Records (${holds.length})`} subtitle="Active restrictions and historical releases" className="lg:col-span-2" bodyClassName="p-4 space-y-3">
          {holds.map((h) => (
            <div key={h.id} className={`rounded-xl border p-4 space-y-2.5 ${h.holdStatus === 'Active' ? 'border-red-200 bg-red-50/40' : 'border-slate-200 bg-slate-50/60'}`}>
              <div className="flex flex-wrap items-start justify-between gap-2">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-sm font-bold text-slate-900">{h.id}</span>
                    <StatusBadge label={h.holdStatus === 'Active' ? 'Active Hold' : 'Released'} tone={h.holdStatus === 'Active' ? 'red' : 'green'} />
                  </div>
                  <button onClick={() => openBatteryProfile(h.batteryId)} className="font-mono text-xs font-semibold text-blue-600 hover:underline">
                    {h.batteryId}
                  </button>
                  <span className="mx-1.5 text-slate-300">·</span>
                  <span className="text-xs font-medium text-slate-700">{h.faultCategory}</span>
                </div>
                <StatusBadge label={h.restrictionType} tone={h.holdStatus === 'Active' ? 'red' : 'grey'} dot={false} />
              </div>

              <p className="text-xs text-slate-700">{h.faultDescription}</p>
              <div className="flex flex-wrap gap-x-4 gap-y-1 text-[11px] text-slate-500">
                <span>Recorded by: <strong>{h.recordedBy}</strong></span>
                <span>Assigned: <strong>{h.assignedTechnician || 'Unassigned'}</strong></span>
                <span>Evidence: <strong className="font-mono">{h.evidenceRef}</strong></span>
                <span>Disposition: <strong>{h.disposition}</strong></span>
                <span>{formatDateTime(h.recordedTimestamp)}</span>
              </div>

              {h.releaseRequest && (
                <div className="rounded-lg bg-emerald-50 border border-emerald-200 px-3 py-2 text-xs text-emerald-800">
                  <strong>Released by {h.releaseRequest.approver}</strong> ({formatDateTime(h.releaseRequest.approvalTimestamp)}) — Report: {h.releaseRequest.inspectionReport}. {h.releaseRequest.remarks}
                </div>
              )}

              {h.holdStatus === 'Active' && (
                <div className="flex justify-end pt-1">
                  <button
                    onClick={() => setReleasingHold(h)}
                    className={hasPermission('release_quarantine') ? btnPrimary : btnSecondary}
                  >
                    <ShieldCheck className="h-4 w-4" />
                    {hasPermission('release_quarantine') ? 'Authorize Release' : 'Release (Requires Authority)'}
                  </button>
                </div>
              )}
            </div>
          ))}
        </Card>
      </div>

      <Modal open={!!releasingHold} title={`Authorized Quarantine Release — ${releasingHold?.id}`} onClose={() => setReleasingHold(null)}>
        <form onSubmit={handleRelease} className="space-y-4">
          <p className="text-xs text-slate-600">
            Approving release for <strong className="font-mono">{releasingHold?.batteryId}</strong> requires an inspection report reference and Maintenance Disposition decision.
          </p>
          <div>
            <label className={labelCls}>Inspection Report Reference *</label>
            <input required value={inspectionReport} onChange={(e) => setInspectionReport(e.target.value)} className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Maintenance Disposition Decision</label>
            <select value={decision} onChange={(e) => setDecision(e.target.value as MaintenanceDisposition)} className={inputCls}>
              {DISPOSITIONS.map((d) => <option key={d} value={d}>{d}</option>)}
            </select>
          </div>
          <div>
            <label className={labelCls}>Release Remarks</label>
            <textarea rows={2} value={releaseRemarks} onChange={(e) => setReleaseRemarks(e.target.value)} placeholder="State verification findings..." className={inputCls} />
          </div>
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setReleasingHold(null)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}>Approve &amp; Update Restriction</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
