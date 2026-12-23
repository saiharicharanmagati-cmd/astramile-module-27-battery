import React, { useState } from 'react';
import { Wrench, Plus } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  Modal,
  PageHeader,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { InspectionRecord, MaintenanceDisposition } from '../types';

export const MaintenancePage: React.FC = () => {
  const { batteries, inspections, addInspection, openBatteryProfile } = useApp();
  const [modalOpen, setModalOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const [batteryId, setBatteryId] = useState(batteries[0]?.id || '');
  const [technician, setTechnician] = useState('Karthik Sharma');
  const [physicalCondition, setPhysicalCondition] = useState<InspectionRecord['physicalCondition']>('Pass');
  const [electricalCheck, setElectricalCheck] = useState<InspectionRecord['electricalCheck']>('Pass');
  const [identifiedFaults, setIdentifiedFaults] = useState('');
  const [correctiveActions, setCorrectiveActions] = useState('');
  const [disposition, setDisposition] = useState<MaintenanceDisposition>('Accepted After Inspection');
  const [status, setStatus] = useState<InspectionRecord['status']>('Completed');
  const [remarks, setRemarks] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addInspection({
      batteryId,
      technician,
      inspectionDate: new Date().toISOString().slice(0, 10),
      physicalCondition,
      electricalCheck,
      identifiedFaults: identifiedFaults || 'None',
      correctiveActions: correctiveActions || 'None required',
      disposition,
      status,
      remarks,
    });
    setFeedback(res);
    setModalOpen(false);
    setIdentifiedFaults('');
    setCorrectiveActions('');
    setRemarks('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Maintenance & Inspection"
        moduleTag="MAINTENANCE"
        subtitle="Manage physical inspections, technician assignments, identified faults, corrective actions, and maintenance dispositions."
        actions={
          <button onClick={() => setModalOpen(true)} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Create Inspection Record
          </button>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
        <Card bodyClassName="p-4">
          <p className="text-xs text-slate-500">Pending Inspections</p>
          <p className="text-2xl font-bold text-amber-600 mt-1">{inspections.filter((i) => i.status === 'Pending').length}</p>
        </Card>
        <Card bodyClassName="p-4">
          <p className="text-xs text-slate-500">In Progress</p>
          <p className="text-2xl font-bold text-blue-600 mt-1">{inspections.filter((i) => i.status === 'In Progress').length}</p>
        </Card>
        <Card bodyClassName="p-4">
          <p className="text-xs text-slate-500">Completed Inspections</p>
          <p className="text-2xl font-bold text-emerald-600 mt-1">{inspections.filter((i) => i.status === 'Completed').length}</p>
        </Card>
      </div>

      <Card title={`Inspection Records (${inspections.length})`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[950px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">ID</th>
                <th className="px-3 py-3">Battery ID</th>
                <th className="px-3 py-3">Technician</th>
                <th className="px-3 py-3">Date</th>
                <th className="px-3 py-3">Physical</th>
                <th className="px-3 py-3">Electrical</th>
                <th className="px-3 py-3">Faults / Actions</th>
                <th className="px-3 py-3">Disposition</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {inspections.map((i) => (
                <tr key={i.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-800">{i.id}</td>
                  <td className="px-3 py-3 font-mono">
                    <button onClick={() => openBatteryProfile(i.batteryId)} className="text-blue-600 hover:underline font-semibold">
                      {i.batteryId}
                    </button>
                  </td>
                  <td className="px-3 py-3">{i.technician}</td>
                  <td className="px-3 py-3 whitespace-nowrap">{i.inspectionDate}</td>
                  <td className="px-3 py-3"><StatusBadge label={i.physicalCondition} /></td>
                  <td className="px-3 py-3"><StatusBadge label={i.electricalCheck} /></td>
                  <td className="px-3 py-3 max-w-xs">
                    <p className="text-slate-800 font-medium truncate">{i.identifiedFaults}</p>
                    <p className="text-slate-500 truncate">{i.correctiveActions}</p>
                  </td>
                  <td className="px-3 py-3"><StatusBadge label={i.disposition} /></td>
                  <td className="px-4 py-3"><StatusBadge label={i.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={modalOpen} title="Create Inspection Record" onClose={() => setModalOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Battery Pack ID</label>
              <select value={batteryId} onChange={(e) => setBatteryId(e.target.value)} className={inputCls}>
                {batteries.map((b) => <option key={b.id} value={b.id}>{b.id}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Assigned Technician</label>
              <input value={technician} onChange={(e) => setTechnician(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Physical Condition</label>
              <select value={physicalCondition} onChange={(e) => setPhysicalCondition(e.target.value as InspectionRecord['physicalCondition'])} className={inputCls}>
                <option value="Pass">Pass</option>
                <option value="Minor Wear">Minor Wear</option>
                <option value="Damaged">Damaged</option>
                <option value="Swelling Detected">Swelling Detected</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Electrical Check</label>
              <select value={electricalCheck} onChange={(e) => setElectricalCheck(e.target.value as InspectionRecord['electricalCheck'])} className={inputCls}>
                <option value="Pass">Pass</option>
                <option value="Marginal">Marginal</option>
                <option value="Fail">Fail</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Maintenance Disposition</label>
              <select value={disposition} onChange={(e) => setDisposition(e.target.value as MaintenanceDisposition)} className={inputCls}>
                <option value="Accepted After Inspection">Accepted After Inspection</option>
                <option value="Additional Inspection Required">Additional Inspection Required</option>
                <option value="Maintenance Required">Maintenance Required</option>
                <option value="Remain Quarantined">Remain Quarantined</option>
                <option value="Retire or Dispose">Retire or Dispose</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Record Status</label>
              <select value={status} onChange={(e) => setStatus(e.target.value as InspectionRecord['status'])} className={inputCls}>
                <option value="Pending">Pending</option>
                <option value="In Progress">In Progress</option>
                <option value="Completed">Completed</option>
              </select>
            </div>
          </div>
          <div>
            <label className={labelCls}>Identified Faults</label>
            <input value={identifiedFaults} onChange={(e) => setIdentifiedFaults(e.target.value)} placeholder="e.g., Connector wear" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Corrective Actions</label>
            <input value={correctiveActions} onChange={(e) => setCorrectiveActions(e.target.value)} placeholder="e.g., Replace harness" className={inputCls} />
          </div>
          <div>
            <label className={labelCls}>Remarks</label>
            <input value={remarks} onChange={(e) => setRemarks(e.target.value)} className={inputCls} />
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setModalOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}><Wrench className="h-4 w-4" /> Save Record</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
