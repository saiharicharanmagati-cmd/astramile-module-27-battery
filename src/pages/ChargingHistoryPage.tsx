import React, { useMemo, useState } from 'react';
import { Download, Search } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, InfoNote, PageHeader, StatusBadge, btnSecondary, formatDateTime, inputCls } from '../components/ui/Primitives';
import { exportToCsv } from '../components/ui/CsvExport';

export const ChargingHistoryPage: React.FC = () => {
  const { results, openBatteryProfile } = useApp();
  const [search, setSearch] = useState('');
  const [outcomeFilter, setOutcomeFilter] = useState('ALL');
  const [chargerFilter, setChargerFilter] = useState('ALL');

  const chargers = Array.from(new Set(results.map((r) => r.chargerId)));

  const filtered = useMemo(() => {
    const q = search.trim().toLowerCase();
    return results.filter((r) => {
      if (outcomeFilter !== 'ALL' && r.outcome !== outcomeFilter) return false;
      if (chargerFilter !== 'ALL' && r.chargerId !== chargerFilter) return false;
      if (!q) return true;
      return (
        r.batteryId.toLowerCase().includes(q) ||
        r.sessionId.toLowerCase().includes(q) ||
        r.cycleId.toLowerCase().includes(q) ||
        r.receiptId.toLowerCase().includes(q)
      );
    });
  }, [results, search, outcomeFilter, chargerFilter]);

  const dupCount = results.filter((r) => r.isDuplicate).length;

  return (
    <div className="space-y-5">
      <PageHeader
        title="Charging Result & History"
        moduleTag="MODULE 27.04"
        subtitle="Verified charging outcomes, duplicate receipt deduplication records, Cycle IDs, and hardware evidence references."
        actions={
          <button
            onClick={() =>
              exportToCsv(
                'astramile_charging_history',
                filtered.map((r) => ({ ...r }))
              )
            }
            className={btnSecondary}
          >
            <Download className="h-4 w-4" /> Export CSV
          </button>
        }
      />

      {dupCount > 0 && (
        <InfoNote tone="amber">
          <strong>{dupCount} Duplicate Charging Receipt(s) Preserved:</strong> Original and repeated receipts are retained for audit integrity, while preventing duplicate cycle counting.
        </InfoNote>
      )}

      <Card bodyClassName="p-4">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
            <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search Battery ID, Session, Cycle, Receipt..." className={`${inputCls} pl-9`} />
          </div>
          <select value={chargerFilter} onChange={(e) => setChargerFilter(e.target.value)} className={inputCls}>
            <option value="ALL">All Chargers</option>
            {chargers.map((c) => <option key={c} value={c}>{c}</option>)}
          </select>
          <select value={outcomeFilter} onChange={(e) => setOutcomeFilter(e.target.value)} className={inputCls}>
            <option value="ALL">All Outcomes</option>
            <option value="Completed">Completed</option>
            <option value="Failed">Failed</option>
            <option value="Interrupted">Interrupted</option>
            <option value="Unknown">Unknown</option>
            <option value="Inconsistent">Inconsistent</option>
          </select>
        </div>
      </Card>

      <Card title={`Charging History (${filtered.length} records)`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Session ID</th>
                <th className="px-3 py-3">Battery ID</th>
                <th className="px-3 py-3">Charger / Bay</th>
                <th className="px-3 py-3">End Time</th>
                <th className="px-3 py-3">Duration</th>
                <th className="px-3 py-3">Final V / Temp / SoC</th>
                <th className="px-3 py-3">Outcome</th>
                <th className="px-3 py-3">Cycle ID</th>
                <th className="px-3 py-3">Receipt</th>
                <th className="px-4 py-3">Verification</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((r) => (
                <tr key={r.id} className={r.isDuplicate ? 'bg-amber-50/40' : 'hover:bg-slate-50'}>
                  <td className="px-4 py-3 font-mono font-medium text-slate-800">{r.sessionId}</td>
                  <td className="px-3 py-3 font-mono">
                    <button onClick={() => openBatteryProfile(r.batteryId)} className="text-blue-600 hover:underline font-semibold">
                      {r.batteryId}
                    </button>
                  </td>
                  <td className="px-3 py-3">{r.chargerId} / {r.bayId}</td>
                  <td className="px-3 py-3 whitespace-nowrap text-slate-600">{formatDateTime(r.endTime)}</td>
                  <td className="px-3 py-3 tabular-nums">{r.durationMin} min</td>
                  <td className="px-3 py-3 font-mono text-slate-700">
                    {r.finalVoltage ?? 'Unk'}V · {r.temperature ?? 'Unk'}°C · {r.reportedSoc ?? 'Unk'}%
                  </td>
                  <td className="px-3 py-3"><StatusBadge label={r.outcome} /></td>
                  <td className="px-3 py-3 font-mono text-slate-700">
                    {r.cycleId}
                    {r.cycleIncremented && <span className="ml-1 text-[10px] text-emerald-600 font-bold">(+1)</span>}
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-600">{r.receiptId}</td>
                  <td className="px-4 py-3"><StatusBadge label={r.verificationStatus} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
