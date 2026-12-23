import React, { useState } from 'react';
import { Download, Search, Lock } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, InfoNote, PageHeader, StatusBadge, btnSecondary, formatDateTime, inputCls } from '../components/ui/Primitives';
import { exportToCsv } from '../components/ui/CsvExport';

export const AuditLogsPage: React.FC = () => {
  const { auditEvents } = useApp();
  const [search, setSearch] = useState('');

  const filtered = auditEvents.filter((a) => {
    const q = search.trim().toLowerCase();
    if (!q) return true;
    return (
      a.action.toLowerCase().includes(q) ||
      a.recordId.toLowerCase().includes(q) ||
      a.userName.toLowerCase().includes(q) ||
      a.entityType.toLowerCase().includes(q)
    );
  });

  return (
    <div className="space-y-5">
      <PageHeader
        title="Audit Logs"
        moduleTag="IMMUTABLE"
        subtitle="Complete tamper-evident history of battery registrations, custody moves, charging events, quarantine actions, and RBAC changes."
        actions={
          <button
            onClick={() => exportToCsv('astramile_audit_logs', filtered.map((a) => ({ ...a })))}
            className={btnSecondary}
          >
            <Download className="h-4 w-4" /> Export Audit CSV
          </button>
        }
      />

      <InfoNote>
        <span className="inline-flex items-center gap-1.5"><Lock className="h-3.5 w-3.5" /> <strong>Append-Only Retention Policy:</strong> Historical audit records cannot be edited or deleted by any user role.</span>
      </InfoNote>

      <Card bodyClassName="p-4">
        <div className="relative max-w-md">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <input value={search} onChange={(e) => setSearch(e.target.value)} placeholder="Search action, record ID, user, or table..." className={`${inputCls} pl-9`} />
        </div>
      </Card>

      <Card title={`Audit Events (${filtered.length})`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[1100px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">Timestamp</th>
                <th className="px-3 py-3">Actor &amp; Role</th>
                <th className="px-3 py-3">Action</th>
                <th className="px-3 py-3">Table / Record ID</th>
                <th className="px-3 py-3">Previous Value</th>
                <th className="px-3 py-3">Updated Value</th>
                <th className="px-4 py-3">Auth / IP</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filtered.map((a) => (
                <tr key={a.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3 whitespace-nowrap text-slate-600">{formatDateTime(a.timestamp)}</td>
                  <td className="px-3 py-3">
                    <p className="font-semibold text-slate-900">{a.userName}</p>
                    <p className="text-[11px] text-slate-500">{a.userRole}</p>
                  </td>
                  <td className="px-3 py-3"><StatusBadge label={a.action} tone="navy" dot={false} /></td>
                  <td className="px-3 py-3 font-mono">
                    <span className="text-slate-400">{a.entityType}/</span>
                    <span className="font-semibold text-slate-800">{a.recordId}</span>
                  </td>
                  <td className="px-3 py-3 text-slate-500 max-w-[180px] truncate">{a.previousValue}</td>
                  <td className="px-3 py-3 text-slate-800 font-medium max-w-[220px] truncate">{a.updatedValue}</td>
                  <td className="px-4 py-3 text-[11px] text-slate-500">
                    <p>{a.authorizationInfo}</p>
                    <p className="font-mono text-slate-400">{a.ipAddress}</p>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
};
