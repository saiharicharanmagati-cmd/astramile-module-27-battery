import React, { useMemo, useState } from 'react';
import { QRCodeSVG } from 'qrcode.react';
import {
  Search,
  Plus,
  Download,
  QrCode,
  ScanLine,
  Eye,
  Archive,
  ArrowUpDown,
} from 'lucide-react';
import { useApp } from '../store/useAppStore';
import {
  Card,
  FeedbackBanner,
  Modal,
  PageHeader,
  StatusBadge,
  btnDanger,
  btnPrimary,
  btnSecondary,
  inputCls,
} from '../components/ui/Primitives';
import { exportToCsv } from '../components/ui/CsvExport';
import type { BatteryPack } from '../types';

export const BatteryInventoryPage: React.FC = () => {
  const {
    batteries,
    evaluateReadiness,
    openBatteryProfile,
    setRoute,
    deactivateBattery,
    globalSearch,
  } = useApp();

  const [search, setSearch] = useState(globalSearch);
  const [chemFilter, setChemFilter] = useState('ALL');
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState<'id' | 'registrationDate' | 'nominalCapacityMah'>('id');
  const [sortAsc, setSortAsc] = useState(true);
  const [qrBattery, setQrBattery] = useState<BatteryPack | null>(null);
  const [scanOpen, setScanOpen] = useState(false);
  const [scanInput, setScanInput] = useState('');
  const [deactivateTarget, setDeactivateTarget] = useState<BatteryPack | null>(null);
  const [deactivateReason, setDeactivateReason] = useState('');
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return batteries
      .filter((b) => {
        if (chemFilter !== 'ALL' && b.chemistry !== chemFilter) return false;
        if (siteFilter !== 'ALL' && b.siteId !== siteFilter) return false;
        if (statusFilter !== 'ALL' && evaluateReadiness(b).category !== statusFilter) return false;
        if (!q) return true;
        return (
          b.id.toLowerCase().includes(q) ||
          b.serialNumber.toLowerCase().includes(q) ||
          b.manufacturer.toLowerCase().includes(q) ||
          b.model.toLowerCase().includes(q) ||
          b.chemistry.toLowerCase().includes(q) ||
          String(b.nominalCapacityMah).includes(q) ||
          (b.equipmentId || '').toLowerCase().includes(q) ||
          b.siteId.toLowerCase().includes(q) ||
          b.currentCustodian.toLowerCase().includes(q) ||
          b.conditionStatus.toLowerCase().includes(q)
        );
      })
      .sort((a, b) => {
        const av = a[sortBy];
        const bv = b[sortBy];
        if (av < bv) return sortAsc ? -1 : 1;
        if (av > bv) return sortAsc ? 1 : -1;
        return 0;
      });
  }, [batteries, search, chemFilter, siteFilter, statusFilter, sortBy, sortAsc, evaluateReadiness]);

  const toggleSort = (field: typeof sortBy) => {
    if (sortBy === field) setSortAsc((v) => !v);
    else {
      setSortBy(field);
      setSortAsc(true);
    }
  };

  const handleExport = () => {
    exportToCsv(
      'astramile_battery_inventory',
      filtered.map((b) => ({
        BatteryPackID: b.id,
        SerialNumber: b.serialNumber,
        Manufacturer: b.manufacturer,
        Model: b.model,
        Chemistry: b.chemistry,
        CellConfig: b.cellConfiguration,
        CapacityMah: b.nominalCapacityMah,
        Location: b.currentLocation,
        Custodian: b.currentCustodian,
        Condition: b.conditionStatus,
        ChargingStatus: b.chargingStatus,
        QuarantineStatus: b.maintenanceRestriction === 'Quarantined' ? 'Quarantined' : 'Clear',
        InventoryReadiness: evaluateReadiness(b).category,
        RegistrationDate: b.registrationDate,
      }))
    );
  };

  const handleScanLookup = (e: React.FormEvent) => {
    e.preventDefault();
    const match = batteries.find(
      (b) => b.id.toLowerCase() === scanInput.trim().toLowerCase() || b.serialNumber.toLowerCase() === scanInput.trim().toLowerCase()
    );
    if (match) {
      setScanOpen(false);
      openBatteryProfile(match.id);
    } else {
      setFeedback({ ok: false, message: `No battery found matching QR value "${scanInput}".` });
      setScanOpen(false);
    }
  };

  const uniqueSites = Array.from(new Set(batteries.map((b) => b.siteId)));

  return (
    <div className="space-y-5">
      <PageHeader
        title="Battery Inventory"
        moduleTag="INVENTORY"
        subtitle="Manage all registered battery packs, custody status, telemetry freshness, QR identity, and exportable records."
        actions={
          <>
            <button onClick={() => setScanOpen(true)} className={btnSecondary}>
              <ScanLine className="h-4 w-4" /> Scan QR
            </button>
            <button onClick={handleExport} className={btnSecondary}>
              <Download className="h-4 w-4" /> Export CSV
            </button>
            <button onClick={() => setRoute('registration')} className={btnPrimary}>
              <Plus className="h-4 w-4" /> Add New Battery
            </button>
          </>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      {/* Search & Filter Toolbar */}
      <Card bodyClassName="p-4">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-5 gap-3">
          <div className="relative lg:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Search ID, SN, manufacturer, model, equipment, custodian..."
              className={`${inputCls} pl-9`}
            />
          </div>
          <select value={chemFilter} onChange={(e) => setChemFilter(e.target.value)} className={inputCls}>
            <option value="ALL">All Chemistries</option>
            <option value="LiPo">LiPo</option>
            <option value="LiHV">LiHV</option>
            <option value="Li-Ion">Li-Ion</option>
            <option value="LiFePO4">LiFePO4</option>
          </select>
          <select value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)} className={inputCls}>
            <option value="ALL">All Sites</option>
            {uniqueSites.map((s) => <option key={s} value={s}>{s}</option>)}
          </select>
          <select value={statusFilter} onChange={(e) => setStatusFilter(e.target.value)} className={inputCls}>
            <option value="ALL">All Readiness States</option>
            <option value="Readiness Criteria Satisfied">Readiness Criteria Satisfied</option>
            <option value="Charging Record Open">Charging Record Open</option>
            <option value="Quarantined">Quarantined</option>
            <option value="Inspection Required">Inspection Required</option>
            <option value="Not Available in Storage">Not Available in Storage</option>
            <option value="Verification Required">Verification Required</option>
          </select>
        </div>
      </Card>

      {/* 14-Column Inventory Table */}
      <Card
        title={`Registered Battery Packs (${filtered.length})`}
        subtitle="Click any Battery Pack ID to open its full individual profile"
        bodyClassName="p-0"
      >
        <div className="overflow-x-auto">
          <table className="min-w-[1400px] w-full text-left text-xs">
            <thead className="bg-slate-50 text-[11px] font-semibold uppercase tracking-wide text-slate-500 border-b border-slate-200">
              <tr>
                <th className="px-4 py-3 cursor-pointer" onClick={() => toggleSort('id')}>
                  <span className="inline-flex items-center gap-1">Pack ID <ArrowUpDown className="h-3 w-3" /></span>
                </th>
                <th className="px-3 py-3">Serial Number</th>
                <th className="px-3 py-3">Manufacturer</th>
                <th className="px-3 py-3">Model</th>
                <th className="px-3 py-3">Chemistry</th>
                <th className="px-3 py-3">Cells</th>
                <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort('nominalCapacityMah')}>
                  <span className="inline-flex items-center gap-1">Capacity <ArrowUpDown className="h-3 w-3" /></span>
                </th>
                <th className="px-3 py-3">Location</th>
                <th className="px-3 py-3">Custodian</th>
                <th className="px-3 py-3">Condition</th>
                <th className="px-3 py-3">Charging</th>
                <th className="px-3 py-3">Quarantine</th>
                <th className="px-3 py-3">Readiness</th>
                <th className="px-3 py-3 cursor-pointer" onClick={() => toggleSort('registrationDate')}>
                  <span className="inline-flex items-center gap-1">Registered <ArrowUpDown className="h-3 w-3" /></span>
                </th>
                <th className="px-4 py-3 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((b) => {
                const readiness = evaluateReadiness(b);
                return (
                  <tr key={b.id} className="hover:bg-blue-50/30 transition-colors">
                    <td className="px-4 py-3 font-mono font-semibold">
                      <button onClick={() => openBatteryProfile(b.id)} className="text-blue-600 hover:underline cursor-pointer">
                        {b.id}
                      </button>
                    </td>
                    <td className="px-3 py-3 font-mono text-slate-700">{b.serialNumber}</td>
                    <td className="px-3 py-3 text-slate-700">{b.manufacturer}</td>
                    <td className="px-3 py-3 text-slate-900 font-medium max-w-[180px] truncate">{b.model}</td>
                    <td className="px-3 py-3"><StatusBadge label={b.chemistry} tone="navy" dot={false} /></td>
                    <td className="px-3 py-3 font-mono text-slate-600">{b.cellConfiguration}</td>
                    <td className="px-3 py-3 font-mono text-slate-800">{b.nominalCapacityMah.toLocaleString()} mAh</td>
                    <td className="px-3 py-3 text-slate-700">{b.currentLocation}</td>
                    <td className="px-3 py-3 text-slate-700">{b.currentCustodian}</td>
                    <td className="px-3 py-3"><StatusBadge label={b.conditionStatus} /></td>
                    <td className="px-3 py-3"><StatusBadge label={b.chargingStatus} /></td>
                    <td className="px-3 py-3">
                      <StatusBadge
                        label={b.maintenanceRestriction === 'Quarantined' ? 'Quarantined' : b.maintenanceRestriction === 'None' ? 'Clear' : b.maintenanceRestriction}
                      />
                    </td>
                    <td className="px-3 py-3"><StatusBadge label={readiness.category} /></td>
                    <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{b.registrationDate}</td>
                    <td className="px-4 py-3 text-right">
                      <div className="inline-flex items-center gap-1">
                        <button
                          onClick={() => openBatteryProfile(b.id)}
                          title="View profile"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-blue-50 hover:text-blue-600 cursor-pointer"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setQrBattery(b)}
                          title="Generate QR Code"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-slate-100 hover:text-slate-800 cursor-pointer"
                        >
                          <QrCode className="h-4 w-4" />
                        </button>
                        <button
                          onClick={() => setDeactivateTarget(b)}
                          title="Retire / Deactivate"
                          className="rounded-lg p-1.5 text-slate-500 hover:bg-red-50 hover:text-red-600 cursor-pointer"
                        >
                          <Archive className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
              {filtered.length === 0 && (
                <tr>
                  <td colSpan={15} className="px-4 py-10 text-center text-sm text-slate-500">
                    No battery packs match your search criteria.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </Card>

      {/* QR Code Modal */}
      <Modal open={!!qrBattery} title={`Battery QR Code — ${qrBattery?.id}`} onClose={() => setQrBattery(null)} maxWidth="max-w-sm">
        {qrBattery && (
          <div className="flex flex-col items-center text-center space-y-4">
            <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
              <QRCodeSVG
                value={JSON.stringify({ id: qrBattery.id, sn: qrBattery.serialNumber, site: qrBattery.siteId })}
                size={180}
              />
            </div>
            <div>
              <p className="font-mono font-bold text-slate-900">{qrBattery.id}</p>
              <p className="text-xs text-slate-500">SN: {qrBattery.serialNumber} · {qrBattery.model}</p>
              <p className="text-xs text-slate-500">Site: {qrBattery.siteId} · {qrBattery.chemistry} {qrBattery.cellConfiguration}</p>
            </div>
            <button onClick={() => window.print()} className={btnPrimary}>Print Asset Label</button>
          </div>
        )}
      </Modal>

      {/* QR Scan Simulation Modal */}
      <Modal open={scanOpen} title="Scan Battery QR Code" onClose={() => setScanOpen(false)} maxWidth="max-w-sm">
        <form onSubmit={handleScanLookup} className="space-y-4">
          <p className="text-xs text-slate-500">Enter or scan a Battery Pack ID or Serial Number (e.g., <code>BAT-2026-0001</code> or <code>TT-12S-260101</code>).</p>
          <input
            autoFocus
            value={scanInput}
            onChange={(e) => setScanInput(e.target.value)}
            placeholder="BAT-2026-0001"
            className={inputCls}
          />
          <div className="flex justify-end gap-2">
            <button type="button" onClick={() => setScanOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}>Open Battery Profile</button>
          </div>
        </form>
      </Modal>

      {/* Deactivate Confirmation */}
      <Modal open={!!deactivateTarget} title={`Retire / Deactivate ${deactivateTarget?.id}`} onClose={() => setDeactivateTarget(null)} maxWidth="max-w-md">
        <div className="space-y-4">
          <p className="text-xs text-slate-600">
            Per retention policy, historical records are preserved and never permanently erased. Provide a retirement reason:
          </p>
          <input
            value={deactivateReason}
            onChange={(e) => setDeactivateReason(e.target.value)}
            placeholder="e.g., End of lifecycle / cell degradation"
            className={inputCls}
          />
          <div className="flex justify-end gap-2">
            <button onClick={() => setDeactivateTarget(null)} className={btnSecondary}>Cancel</button>
            <button
              onClick={() => {
                if (!deactivateTarget) return;
                const res = deactivateBattery(deactivateTarget.id, deactivateReason || 'Retired by policy');
                setFeedback(res);
                setDeactivateTarget(null);
                setDeactivateReason('');
              }}
              className={btnDanger}
            >
              Confirm Retire
            </button>
          </div>
        </div>
      </Modal>
    </div>
  );
};
