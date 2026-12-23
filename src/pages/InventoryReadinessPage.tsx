import React, { useState } from 'react';
import { Download } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, InfoNote, PageHeader, StatusBadge, btnSecondary, formatDateTime } from '../components/ui/Primitives';
import { exportToCsv } from '../components/ui/CsvExport';
import type { ReadinessCategory } from '../types';

const CATEGORIES: ReadinessCategory[] = [
  'Readiness Criteria Satisfied',
  'Charging Record Open',
  'Quarantined',
  'Inspection Required',
  'Not Available in Storage',
  'Verification Required',
];

export const InventoryReadinessPage: React.FC = () => {
  const { batteries, evaluateReadiness, openBatteryProfile } = useApp();
  const [catFilter, setCatFilter] = useState<string>('ALL');

  const evaluated = batteries.map((b) => ({ battery: b, eval: evaluateReadiness(b) }));
  const filtered = catFilter === 'ALL' ? evaluated : evaluated.filter((e) => e.eval.category === catFilter);

  return (
    <div className="space-y-5">
      <PageHeader
        title="Inventory Readiness"
        moduleTag="MODULE 27.06"
        subtitle="Assess whether batteries satisfy approved inventory readiness criteria across custody, telemetry freshness, holds, and compatibility."
        actions={
          <button
            onClick={() =>
              exportToCsv(
                'astramile_inventory_readiness',
                evaluated.map(({ battery: b, eval: ev }) => ({
                  BatteryID: b.id,
                  Category: ev.category,
                  Custody: b.custodyStatus,
                  Condition: b.conditionStatus,
                  SourceAgeMin: ev.sourceFreshMinutes ?? 'Unknown',
                  CompatibilityApproved: ev.compatibilityApproved ? 'Yes' : 'No',
                  Quarantine: b.maintenanceRestriction,
                  Reasons: ev.reasons.join('; '),
                }))
              )
            }
            className={btnSecondary}
          >
            <Download className="h-4 w-4" /> Export Readiness Report
          </button>
        }
      />

      <InfoNote tone="amber">
        <strong>Important Notice:</strong> Inventory readiness indicates applicable inventory criteria only. It does <strong>not</strong> independently establish drone airworthiness, fleet activation eligibility, or authorization to operate.
      </InfoNote>

      <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-6 gap-3">
        {CATEGORIES.map((cat) => {
          const count = evaluated.filter((e) => e.eval.category === cat).length;
          const active = catFilter === cat;
          return (
            <button
              key={cat}
              onClick={() => setCatFilter(active ? 'ALL' : cat)}
              className={`rounded-xl border p-3.5 text-left transition-all cursor-pointer ${
                active ? 'border-blue-500 bg-blue-50 ring-2 ring-blue-500/20' : 'border-slate-200 bg-white hover:border-slate-300'
              }`}
            >
              <p className="text-2xl font-bold text-slate-900 tabular-nums">{count}</p>
              <p className="mt-1 text-xs font-medium text-slate-600 leading-tight">{cat}</p>
            </button>
          );
        })}
      </div>

      <Card title={`Readiness Evaluation Matrix (${filtered.length})`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Battery ID</th>
                <th className="px-3 py-3">Readiness Category</th>
                <th className="px-3 py-3">Last Verified Charge</th>
                <th className="px-3 py-3">Cycles</th>
                <th className="px-3 py-3">Custody</th>
                <th className="px-3 py-3">Source Age</th>
                <th className="px-3 py-3">Compatibility</th>
                <th className="px-4 py-3">Evidence / Rationale</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map(({ battery: b, eval: ev }) => (
                <tr key={b.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 font-mono">
                    <button onClick={() => openBatteryProfile(b.id)} className="text-blue-600 hover:underline font-semibold">
                      {b.id}
                    </button>
                  </td>
                  <td className="px-3 py-3"><StatusBadge label={ev.category} /></td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDateTime(b.lastVerifiedCharge)}</td>
                  <td className="px-3 py-3 font-mono">{b.cycleCount}</td>
                  <td className="px-3 py-3">{b.custodyStatus}</td>
                  <td className="px-3 py-3">
                    {ev.sourceFreshMinutes !== null ? (
                      <span className={ev.isStale ? 'text-amber-600 font-semibold' : 'text-emerald-600 font-semibold'}>
                        {ev.sourceFreshMinutes} min
                      </span>
                    ) : (
                      <span className="text-slate-400">Unknown</span>
                    )}
                  </td>
                  <td className="px-3 py-3">
                    <StatusBadge label={ev.compatibilityApproved ? 'Approved' : 'Unverified'} />
                  </td>
                  <td className="px-4 py-3 text-slate-600 max-w-sm">{ev.reasons.join(' ')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
