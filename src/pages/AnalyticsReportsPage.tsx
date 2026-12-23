import React, { useState } from 'react';
import { Download, Printer, FileSpreadsheet } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, PageHeader, btnPrimary, btnSecondary, inputCls } from '../components/ui/Primitives';
import { exportToCsv, exportToExcelTsv, printReport } from '../components/ui/CsvExport';

export const AnalyticsReportsPage: React.FC = () => {
  const { batteries, results, holds, inspections, settings } = useApp();
  const [siteFilter, setSiteFilter] = useState('ALL');
  const [chemFilter, setChemFilter] = useState('ALL');

  const filteredBats = batteries.filter(
    (b) => (siteFilter === 'ALL' || b.siteId === siteFilter) && (chemFilter === 'ALL' || b.chemistry === chemFilter)
  );

  const batteryReports = [
    { name: 'Total Battery Inventory Report', count: filteredBats.length, fn: () => filteredBats.map((b) => ({ ID: b.id, SN: b.serialNumber, Model: b.model, Chemistry: b.chemistry, CapacityMah: b.nominalCapacityMah, Site: b.siteId, Location: b.currentLocation, SoC: b.soc ?? 'Unknown', SoH: b.soh ?? 'Unknown', Cycles: b.cycleCount })) },
    { name: 'Battery Chemistry & Capacity Report', count: filteredBats.length, fn: () => filteredBats.map((b) => ({ ID: b.id, Chemistry: b.chemistry, CellConfig: b.cellConfiguration, NominalV: b.ratedVoltage, CapacityMah: b.nominalCapacityMah })) },
    { name: 'Battery Cycle Count & Condition Report', count: filteredBats.length, fn: () => filteredBats.map((b) => ({ ID: b.id, Cycles: b.cycleCount, Condition: b.conditionStatus, SoH: b.soh ?? 'Unknown', FaultCode: b.faultCode || 'None' })) },
    { name: 'Battery Quarantine Report', count: holds.length, fn: () => holds.map((h) => ({ HoldID: h.id, BatteryID: h.batteryId, Category: h.faultCategory, Status: h.holdStatus, Disposition: h.disposition, RecordedBy: h.recordedBy })) },
  ];

  const chargingReports = [
    { name: 'Charging Session & Outcome Report', count: results.length, fn: () => results.map((r) => ({ SessionID: r.sessionId, BatteryID: r.batteryId, Charger: r.chargerId, Outcome: r.outcome, DurationMin: r.durationMin, CycleID: r.cycleId, Verification: r.verificationStatus })) },
    { name: 'Charging Failure & Duplicate Audit', count: results.filter((r) => r.outcome === 'Failed' || r.isDuplicate).length, fn: () => results.filter((r) => r.outcome === 'Failed' || r.isDuplicate).map((r) => ({ ResultID: r.id, BatteryID: r.batteryId, ReceiptID: r.receiptId, Outcome: r.outcome, IsDuplicate: r.isDuplicate ? 'Yes' : 'No' })) },
  ];

  const maintReports = [
    { name: 'Battery Inspection & Maintenance Report', count: inspections.length, fn: () => inspections.map((i) => ({ ID: i.id, BatteryID: i.batteryId, Technician: i.technician, Date: i.inspectionDate, Physical: i.physicalCondition, Electrical: i.electricalCheck, Disposition: i.disposition, Status: i.status })) },
  ];

  const renderSection = (title: string, items: { name: string; count: number; fn: () => Record<string, unknown>[] }[]) => (
    <Card title={title}>
      <div className="divide-y divide-slate-100">
        {items.map((r) => (
          <div key={r.name} className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-3 first:pt-0 last:pb-0">
            <div>
              <p className="text-sm font-semibold text-slate-900">{r.name}</p>
              <p className="text-xs text-slate-500">{r.count} record(s) matching current filters</p>
            </div>
            <div className="flex flex-wrap gap-2">
              <button onClick={() => exportToCsv(r.name.toLowerCase().replace(/\s+/g, '_'), r.fn())} className={btnSecondary}>
                <Download className="h-3.5 w-3.5" /> CSV
              </button>
              <button onClick={() => exportToExcelTsv(r.name.toLowerCase().replace(/\s+/g, '_'), r.fn())} className={btnSecondary}>
                <FileSpreadsheet className="h-3.5 w-3.5" /> Excel
              </button>
              <button onClick={printReport} className={btnPrimary}>
                <Printer className="h-3.5 w-3.5" /> PDF
              </button>
            </div>
          </div>
        ))}
      </div>
    </Card>
  );

  return (
    <div className="space-y-5">
      <PageHeader
        title="Analytics & Reports"
        moduleTag="REPORTS"
        subtitle="Generate and export Battery, Charging, and Maintenance compliance reports in CSV, Excel, or printable PDF."
        actions={
          <div className="flex gap-2">
            <select value={siteFilter} onChange={(e) => setSiteFilter(e.target.value)} className={`${inputCls} w-40`}>
              <option value="ALL">All Sites</option>
              {settings.sites.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
            </select>
            <select value={chemFilter} onChange={(e) => setChemFilter(e.target.value)} className={`${inputCls} w-36`}>
              <option value="ALL">All Chemistries</option>
              <option value="LiPo">LiPo</option>
              <option value="LiHV">LiHV</option>
              <option value="Li-Ion">Li-Ion</option>
              <option value="LiFePO4">LiFePO4</option>
            </select>
          </div>
        }
      />

      {renderSection('Battery Reports', batteryReports)}
      {renderSection('Charging Reports', chargingReports)}
      {renderSection('Maintenance & Inspection Reports', maintReports)}
    </div>
  );
};
