import React, { useState } from 'react';
import { Cpu, Plus, ShieldCheck } from 'lucide-react';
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
import type { HardwareDevice } from '../types';

export const HardwareIntegrationPage: React.FC = () => {
  const { hardware, registerHardware } = useApp();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const [id, setId] = useState('');
  const [name, setName] = useState('');
  const [category, setCategory] = useState<HardwareDevice['category']>('Smart Charger');
  const [manufacturer, setManufacturer] = useState('AstraCharge');
  const [modelNumber, setModelNumber] = useState('AC-3000W-HV');
  const [serialNumber, setSerialNumber] = useState('');
  const [protocol, setProtocol] = useState<HardwareDevice['protocol']>('CAN');
  const [firmwareVersion, setFirmwareVersion] = useState('v4.2.1');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = registerHardware({
      id: id.trim(),
      name: name.trim(),
      category,
      manufacturer,
      modelNumber,
      serialNumber,
      protocol,
      connectionStatus: 'Connected',
      firmwareVersion,
      supportedMeasurements: ['Voltage', 'Current', 'Temp'],
      faultInfo: null,
      authenticated: true,
    });
    setFeedback(res);
    if (res.ok) {
      setOpen(false);
      setId('');
      setName('');
      setSerialNumber('');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="Hardware Integration"
        moduleTag="HARDWARE"
        subtitle="Manage connected BMS units, smart chargers, sensors, gateways, communication protocols, and device authentication."
        actions={
          <button onClick={() => setOpen(true)} className={btnPrimary}>
            <Plus className="h-4 w-4" /> Register Hardware
          </button>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <InfoNote>
        Supported interfaces include USB, UART/Serial, RS485, CAN, Ethernet, Wi-Fi, MQTT, and REST API. Do not assume every BMS or charger supports all protocols — only verified capabilities are displayed per device.
      </InfoNote>

      <div className="grid grid-cols-2 sm:grid-cols-4 gap-3.5">
        <Card bodyClassName="p-4"><p className="text-xs text-slate-500">Total Devices</p><p className="text-2xl font-bold text-slate-900 mt-1">{hardware.length}</p></Card>
        <Card bodyClassName="p-4"><p className="text-xs text-slate-500">Connected</p><p className="text-2xl font-bold text-emerald-600 mt-1">{hardware.filter((h) => h.connectionStatus === 'Connected').length}</p></Card>
        <Card bodyClassName="p-4"><p className="text-xs text-slate-500">Fault / Disconnected</p><p className="text-2xl font-bold text-red-600 mt-1">{hardware.filter((h) => h.connectionStatus === 'Fault' || h.connectionStatus === 'Disconnected').length}</p></Card>
        <Card bodyClassName="p-4"><p className="text-xs text-slate-500">Authenticated Sources</p><p className="text-2xl font-bold text-blue-600 mt-1">{hardware.filter((h) => h.authenticated).length}</p></Card>
      </div>

      <Card title="Registered Hardware Devices" bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[1050px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Hardware ID</th>
                <th className="px-3 py-3">Name &amp; Category</th>
                <th className="px-3 py-3">Manufacturer / Model</th>
                <th className="px-3 py-3">Protocol</th>
                <th className="px-3 py-3">Firmware</th>
                <th className="px-3 py-3">Measurements</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Auth</th>
                <th className="px-4 py-3">Last Comm / Fault</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {hardware.map((h) => (
                <tr key={h.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono font-semibold text-slate-900">{h.id}</td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-slate-800">{h.name}</p>
                    <p className="text-[11px] text-slate-500">{h.category}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{h.manufacturer} · {h.modelNumber}</td>
                  <td className="px-3 py-3"><StatusBadge label={h.protocol} tone="navy" dot={false} /></td>
                  <td className="px-3 py-3 font-mono text-slate-600">{h.firmwareVersion || 'N/A'}</td>
                  <td className="px-3 py-3 text-slate-600 max-w-[160px] truncate">{h.supportedMeasurements.join(', ')}</td>
                  <td className="px-3 py-3"><StatusBadge label={h.connectionStatus} /></td>
                  <td className="px-3 py-3">
                    {h.authenticated ? <ShieldCheck className="h-4 w-4 text-emerald-600" /> : <StatusBadge label="Unauth" tone="red" />}
                  </td>
                  <td className="px-4 py-3">
                    <p className="text-slate-600 whitespace-nowrap">{formatDateTime(h.lastCommunication)}</p>
                    {h.faultInfo && <p className="text-[11px] text-red-600 font-medium">{h.faultInfo}</p>}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <Modal open={open} title="Register Hardware Device" onClose={() => setOpen(false)}>
        <form onSubmit={handleSubmit} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Hardware ID *</label><input required value={id} onChange={(e) => setId(e.target.value)} placeholder="HW-CHG-09" className={inputCls} /></div>
            <div><label className={labelCls}>Device Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} placeholder="Smart Charger D1" className={inputCls} /></div>
            <div>
              <label className={labelCls}>Category</label>
              <select value={category} onChange={(e) => setCategory(e.target.value as HardwareDevice['category'])} className={inputCls}>
                <option value="Smart Charger">Smart Charger</option>
                <option value="BMS">BMS</option>
                <option value="Voltage Sensor">Voltage Sensor</option>
                <option value="Current Sensor">Current Sensor</option>
                <option value="Temperature Sensor">Temperature Sensor</option>
                <option value="Industrial Gateway">Industrial Gateway</option>
                <option value="Station Controller">Station Controller</option>
              </select>
            </div>
            <div>
              <label className={labelCls}>Protocol</label>
              <select value={protocol} onChange={(e) => setProtocol(e.target.value as HardwareDevice['protocol'])} className={inputCls}>
                <option value="CAN">CAN</option>
                <option value="RS485">RS485</option>
                <option value="MQTT">MQTT</option>
                <option value="REST API">REST API</option>
                <option value="Ethernet">Ethernet</option>
                <option value="Wi-Fi">Wi-Fi</option>
                <option value="UART / Serial">UART / Serial</option>
                <option value="USB">USB</option>
              </select>
            </div>
            <div><label className={labelCls}>Manufacturer</label><input value={manufacturer} onChange={(e) => setManufacturer(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Model Number</label><input value={modelNumber} onChange={(e) => setModelNumber(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Serial Number *</label><input required value={serialNumber} onChange={(e) => setSerialNumber(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Firmware Version</label><input value={firmwareVersion} onChange={(e) => setFirmwareVersion(e.target.value)} className={inputCls} /></div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}><Cpu className="h-4 w-4" /> Register Device</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
