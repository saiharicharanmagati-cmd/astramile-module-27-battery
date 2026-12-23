import React, { useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import { PackagePlus, CheckCircle2, FileUp } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  InfoNote,
  PageHeader,
  btnPrimary,
  btnSecondary,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { BatteryChemistry, LocationCategory } from '../types';

export const BatteryRegistrationPage: React.FC = () => {
  const {
    nextBatteryId,
    registerBattery,
    chemistryProfiles,
    compatibilityProfiles,
    settings,
    openBatteryProfile,
  } = useApp();

  const [serialNumber, setSerialNumber] = useState('');
  const [manufacturer, setManufacturer] = useState('Tattu');
  const [model, setModel] = useState('Tattu Plus 1.0 16000mAh 12S');
  const [modelNumber, setModelNumber] = useState('TA-16000-12S-HV');
  const [chemistry, setChemistry] = useState<BatteryChemistry>('LiHV');
  const [chemistryProfileId, setChemistryProfileId] = useState(chemistryProfiles[1]?.id || 'CHEM-LIHV-12S');
  const [cellConfiguration, setCellConfiguration] = useState('12S2P');
  const [cellCount, setCellCount] = useState(12);
  const [ratedVoltage, setRatedVoltage] = useState(45.6);
  const [maxRatedVoltage, setMaxRatedVoltage] = useState(52.2);
  const [nominalCapacityMah, setNominalCapacityMah] = useState(16000);
  const [ownerOrganization, setOwnerOrganization] = useState('ASTRAMILE Ops');
  const [department, setDepartment] = useState('Heavy Lift Division');
  const [compatibleEquipmentRef, setCompatibleEquipmentRef] = useState(compatibilityProfiles[0]?.compatibleEquipment || 'ASTRA-X8 Heavy Lift');
  const [compatibleChargerRef, setCompatibleChargerRef] = useState(compatibilityProfiles[0]?.compatibleCharger || 'CHG-SMART-3000W');
  const [compatibleBmsRef, setCompatibleBmsRef] = useState(compatibilityProfiles[0]?.compatibleBms || 'BMS-TI-BQ76952');
  const [siteId, setSiteId] = useState(settings.sites[0]?.id || 'SITE-BLR-01');
  const [currentCustodian, setCurrentCustodian] = useState('Priya Menon');
  const [currentLocation, setCurrentLocation] = useState<LocationCategory>('Battery Storage');
  const [datasheetName, setDatasheetName] = useState('');
  const [remarks, setRemarks] = useState('');

  const [feedback, setFeedback] = useState<{ ok: boolean; message: string; id?: string } | null>(null);
  const [createdId, setCreatedId] = useState<string | null>(null);

  const previewId = nextBatteryId();

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerBattery({
      serialNumber,
      manufacturer,
      model,
      modelNumber,
      chemistry,
      chemistryProfileId,
      cellConfiguration,
      cellCount: Number(cellCount),
      ratedVoltage: Number(ratedVoltage),
      maxRatedVoltage: Number(maxRatedVoltage),
      nominalCapacityMah: Number(nominalCapacityMah),
      ownerOrganization,
      department,
      compatibleEquipmentRef,
      compatibleChargerRef,
      compatibleBmsRef,
      siteId,
      currentLocation,
      currentCustodian,
      registrationStatus: 'Active',
      remarks,
      datasheetName: datasheetName || undefined,
    });
    setFeedback(res);
    if (res.ok && res.id) {
      setCreatedId(res.id);
      setSerialNumber('');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Battery Registration"
        moduleTag="MODULE 27.01"
        subtitle="Register a new battery pack with unique auto-generated identity, duplicate serial number guard, compatibility check, and QR label generation."
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {createdId && (
        <Card className="border-emerald-200 bg-emerald-50/40">
          <div className="flex flex-col sm:flex-row items-center gap-6">
            <div className="rounded-xl border border-slate-200 bg-white p-3">
              <QRCodeSVG value={JSON.stringify({ id: createdId, site: siteId })} size={108} />
            </div>
            <div className="space-y-2 text-center sm:text-left">
              <div className="inline-flex items-center gap-1.5 text-emerald-700 font-semibold text-sm">
                <CheckCircle2 className="h-4 w-4" /> Pack Registered &amp; QR Generated
              </div>
              <p className="text-lg font-mono font-bold text-slate-900">{createdId}</p>
              <p className="text-xs text-slate-600">Audit event recorded. Initial telemetry marked Unknown until verified hardware reports.</p>
              <div className="flex flex-wrap gap-2 justify-center sm:justify-start pt-1">
                <button onClick={() => openBatteryProfile(createdId)} className={btnPrimary}>Open Battery Profile</button>
                <button onClick={() => setCreatedId(null)} className={btnSecondary}>Dismiss</button>
              </div>
            </div>
          </div>
        </Card>
      )}

      <InfoNote>
        Validation rules active: Duplicate Manufacturer Serial Numbers are automatically rejected. Equipment compatibility references are verified against approved profiles.
      </InfoNote>

      <form onSubmit={handleSubmit} className="space-y-5">
        {/* Identification */}
        <Card title="1. Battery Identification" subtitle="Auto-generated unique ID and manufacturer identity">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Battery Pack ID (Auto-Generated)</label>
              <input value={previewId} disabled className={`${inputCls} bg-slate-100 font-mono font-semibold text-slate-600`} />
            </div>
            <div>
              <label className={labelCls}>Manufacturer Serial Number *</label>
              <input required value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} placeholder="e.g., TT-12S-260199" className={`${inputCls} font-mono`} />
            </div>
            <div>
              <label className={labelCls}>Manufacturer *</label>
              <input required value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Battery Model *</label>
              <input required value={model} onChange={(e) => setModel(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Battery Model Number</label>
              <input value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Battery Datasheet (PDF)</label>
              <label className="flex items-center gap-2 rounded-lg border border-dashed border-slate-300 bg-slate-50 px-3 py-2 text-xs text-slate-600 cursor-pointer hover:border-blue-400">
                <FileUp className="h-4 w-4 text-slate-400" />
                <span className="truncate">{datasheetName || 'Attach manufacturer datasheet...'}</span>
                <input
                  type="file"
                  accept=".pdf,.doc,.docx"
                  className="hidden"
                  onChange={(e) => setDatasheetName(e.target.files?.[0]?.name || '')}
                />
              </label>
            </div>
          </div>
        </Card>

        {/* Specifications */}
        <Card title="2. Battery Specifications" subtitle="Electrical and chemistry profile parameters">
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
            <div>
              <label className={labelCls}>Battery Chemistry</label>
              <select value={chemistry} onChange={(e) => setChemistry(e.target.value as BatteryChemistry)} className={inputCls}>
                <option value="LiPo">LiPo</option>
                <option value="LiHV">LiHV</option>
                <option value="Li-Ion">Li-Ion</option>
                <option value="LiFePO4">LiFePO4</option>
                <option value="Solid-State">Solid-State</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Chemistry Profile ID</label>
              <select value={chemistryProfileId} onChange={(e) => setChemistryProfileId(e.target.value)} className={inputCls}>
                {chemistryProfiles.map((cp) => (
                  <option key={cp.id} value={cp.id}>{cp.id} ({cp.name})</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Cell Configuration</label>
              <input value={cellConfiguration} onChange={(e) => setCellConfiguration(e.target.value)} placeholder="12S2P" className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Number of Cells</label>
              <input type="number" min={1} max={32} value={cellCount} onChange={(e) => setCellCount(Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Rated Voltage (V)</label>
              <input type="number" step="0.1" value={ratedVoltage} onChange={(e) => setRatedVoltage(Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Max Rated Voltage (V)</label>
              <input type="number" step="0.1" value={maxRatedVoltage} onChange={(e) => setMaxRatedVoltage(Number(e.target.value))} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Nominal Capacity (mAh)</label>
              <input type="number" min={500} value={nominalCapacityMah} onChange={(e) => setNominalCapacityMah(Number(e.target.value))} className={inputCls} />
            </div>
          </div>
        </Card>

        {/* Ownership & Compatibility */}
        <Card title="3. Ownership &amp; Compatibility" subtitle="Approved equipment, charger, BMS references, and site assignment">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div>
              <label className={labelCls}>Owner Organization</label>
              <input value={ownerOrganization} onChange={(e) => setOwnerOrganization(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Department / Unit</label>
              <input value={department} onChange={(e) => setDepartment(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Site ID</label>
              <select value={siteId} onChange={(e) => setSiteId(e.target.value)} className={inputCls}>
                {settings.sites.map((s) => <option key={s.id} value={s.id}>{s.id} — {s.name}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Compatible Equipment Reference *</label>
              <select value={compatibleEquipmentRef} onChange={(e) => setCompatibleEquipmentRef(e.target.value)} className={inputCls}>
                {compatibilityProfiles.map((c) => <option key={c.id} value={c.compatibleEquipment}>{c.compatibleEquipment}</option>)}
                <option value="INVALID-REF-TEST">INVALID-REF-TEST (Test Rejection)</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Compatible Charger Reference *</label>
              <select value={compatibleChargerRef} onChange={(e) => setCompatibleChargerRef(e.target.value)} className={inputCls}>
                {Array.from(new Set(compatibilityProfiles.map((c) => c.compatibleCharger))).map((chg) => (
                  <option key={chg} value={chg}>{chg}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Compatible BMS Reference *</label>
              <select value={compatibleBmsRef} onChange={(e) => setCompatibleBmsRef(e.target.value)} className={inputCls}>
                {Array.from(new Set(compatibilityProfiles.map((c) => c.compatibleBms))).map((bms) => (
                  <option key={bms} value={bms}>{bms}</option>
                ))}
              </select>
            </div>
            <div>
              <label className={labelCls}>Initial Location</label>
              <select value={currentLocation} onChange={(e) => setCurrentLocation(e.target.value as LocationCategory)} className={inputCls}>
                <option value="Battery Storage">Battery Storage</option>
                <option value="Inspection Area">Inspection Area</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Current Custodian</label>
              <input value={currentCustodian} onChange={(e) => setCurrentCustodian(e.target.value)} className={inputCls} />
            </div>
            <div>
              <label className={labelCls}>Remarks</label>
              <input value={remarks} onChange={(e) => setRemarks(e.target.value)} placeholder="Initial acceptance notes..." className={inputCls} />
            </div>
          </div>

          <div className="mt-6 flex justify-end gap-2 border-t border-slate-100 pt-4">
            <button type="submit" className={btnPrimary}>
              <PackagePlus className="h-4 w-4" /> Register Battery &amp; Generate QR
            </button>
          </div>
        </Card>
      </form>
    </div>
  );
};
