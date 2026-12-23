import React, { useState } from 'react';
import { Link2, Plus } from 'lucide-react';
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
import type { BatteryChemistry } from '../types';

export const CompatibilityPage: React.FC = () => {
  const { compatibilityProfiles, addCompatibility, currentUser } = useApp();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const [batteryModel, setBatteryModel] = useState('');
  const [chemistry, setChemistry] = useState<BatteryChemistry>('LiHV');
  const [voltage, setVoltage] = useState(45.6);
  const [capacityMah, setCapacityMah] = useState(16000);
  const [compatibleCharger, setCompatibleCharger] = useState('CHG-SMART-3000W');
  const [compatibleEquipment, setCompatibleEquipment] = useState('');
  const [compatibleBms, setCompatibleBms] = useState('BMS-TI-BQ76952');
  const [manufacturerRef, setManufacturerRef] = useState('');

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addCompatibility({
      batteryModel,
      chemistry,
      voltage: Number(voltage),
      capacityMah: Number(capacityMah),
      compatibleCharger,
      compatibleEquipment,
      compatibleBms,
      manufacturerRef,
      approvalStatus: 'Approved',
      verifiedBy: currentUser?.name || 'Hardware Engineer',
    });
    setFeedback(res);
    setOpen(false);
    setBatteryModel('');
    setCompatibleEquipment('');
    setManufacturerRef('');
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Equipment Compatibility Management"
        moduleTag="COMPATIBILITY"
        subtitle="Approved battery ↔ drone ↔ charger ↔ BMS compatibility matrices used to reject invalid registration and pairing references."
        actions={
          <button onClick={() => setOpen(true)} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Add Profile
          </button>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <Card title={`Compatibility Profiles (${compatibilityProfiles.length})`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[1000px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Profile ID</th>
                <th className="px-3 py-3">Battery Model</th>
                <th className="px-3 py-3">Chemistry / Spec</th>
                <th className="px-3 py-3">Compatible Equipment</th>
                <th className="px-3 py-3">Compatible Charger</th>
                <th className="px-3 py-3">Compatible BMS</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-4 py-3">Verified By</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {compatibilityProfiles.map((c) => (
                <tr key={c.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900">{c.id}</td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-slate-800">{c.batteryModel}</p>
                    <p className="text-[11px] font-mono text-slate-400">{c.manufacturerRef}</p>
                  </td>
                  <td className="px-3 py-3">{c.chemistry} · {c.voltage}V · {c.capacityMah.toLocaleString()}mAh</td>
                  <td className="px-3 py-3 font-medium text-blue-700">{c.compatibleEquipment}</td>
                  <td className="px-3 py-3 font-mono text-slate-700">{c.compatibleCharger}</td>
                  <td className="px-3 py-3 font-mono text-slate-700">{c.compatibleBms}</td>
                  <td className="px-3 py-3"><StatusBadge label={c.approvalStatus} /></td>
                  <td className="px-4 py-3 text-slate-600">{c.verifiedBy}<span className="block text-[10px] text-slate-400">{c.verificationDate}</span></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Create Compatibility Profile" onClose={() => setOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div><label className={labelCls}>Battery Model *</label><input required value={batteryModel} onChange={(e) => setBatteryModel(e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-3 gap-3">
            <div>
              <label className={labelCls}>Chemistry</label>
              <select value={chemistry} onChange={(e) => setChemistry(e.target.value as BatteryChemistry)} className={inputCls}>
                <option value="LiPo">LiPo</option>
                <option value="LiHV">LiHV</option>
                <option value="Li-Ion">Li-Ion</option>
                <option value="LiFePO4">LiFePO4</option>
              </select>
            </div>
            <div><label className={labelCls}>Voltage (V)</label><input type="number" step="0.1" value={voltage} onChange={(e) => setVoltage(Number(e.target.value))} className={inputCls} /></div>
            <div><label className={labelCls}>Capacity (mAh)</label><input type="number" value={capacityMah} onChange={(e) => setCapacityMah(Number(e.target.value))} className={inputCls} /></div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Compatible Equipment *</label><input required value={compatibleEquipment} onChange={(e) => setCompatibleEquipment(e.target.value)} placeholder="ASTRA-X12 Cargo" className={inputCls} /></div>
            <div><label className={labelCls}>Compatible Charger *</label><input required value={compatibleCharger} onChange={(e) => setCompatibleCharger(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Compatible BMS *</label><input required value={compatibleBms} onChange={(e) => setCompatibleBms(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Manufacturer Ref</label><input value={manufacturerRef} onChange={(e) => setManufacturerRef(e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}><Link2 className="h-4 w-4" /> Save Profile</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
