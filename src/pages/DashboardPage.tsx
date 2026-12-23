import React from 'react';
import {
  Battery,
  CheckCircle2,
  Package,
  Plane,
  Zap,
  Wrench,
  ShieldAlert,
  ClipboardCheck,
  Server,
  Activity,
  XCircle,
  RefreshCw,
  AlertTriangle,
  Clock,
} from 'lucide-react';
import {
  ResponsiveContainer,
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  CartesianGrid,
  PieChart,
  Pie,
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area,
  Legend,
} from 'recharts';
import { useApp } from '../store/useAppStore';
import { Card, KpiCard, PageHeader, StatusBadge, btnPrimary, btnSecondary, formatDateTime } from '../components/ui/Primitives';

const PIE_COLORS = ['#2563eb', '#10b981', '#f59e0b', '#ef4444', '#64748b', '#8b5cf6'];

export const DashboardPage: React.FC = () => {
  const {
    batteries,
    stations,
    sessions,
    results,
    holds,
    custodyMovements,
    auditEvents,
    inspections,
    notifications,
    evaluateReadiness,
    setRoute,
    openBatteryProfile,
  } = useApp();

  // Compute all 12 KPIs from live state
  const totalRegistered = batteries.length;
  const availableCount = batteries.filter((b) => evaluateReadiness(b).category === 'Readiness Criteria Satisfied').length;
  const inStorageCount = batteries.filter((b) => b.currentLocation === 'Battery Storage').length;
  const installedCount = batteries.filter((b) => b.currentLocation === 'Installed in Drone').length;
  const chargingCount = batteries.filter((b) => b.chargingStatus === 'Charging').length;
  const maintenanceCount = batteries.filter((b) => b.maintenanceRestriction === 'Maintenance Required' || b.currentLocation === 'Maintenance Facility').length;
  const quarantinedCount = batteries.filter((b) => b.maintenanceRestriction === 'Quarantined').length;
  const inspectionReqCount = batteries.filter((b) => b.maintenanceRestriction === 'Inspection Required' || b.currentLocation === 'Inspection Area').length;
  const totalStations = stations.length;
  const activeSessionsCount = sessions.filter((s) => s.status === 'Active').length;
  const failedSessionsCount = results.filter((r) => r.outcome === 'Failed' || r.outcome === 'Inconsistent').length;
  const totalCycles = batteries.reduce((sum, b) => sum + b.cycleCount, 0);

  // Chart datasets (12 charts required by Section 3.2)
  const inventoryByLocation = ['Battery Storage', 'Installed in Drone', 'Charging Station', 'Maintenance Facility', 'Inspection Area', 'Quarantine Location'].map((loc) => ({
    name: loc.replace('Location', '').replace('Facility', '').trim(),
    count: batteries.filter((b) => b.currentLocation === loc).length,
  }));

  const chemCounts = Object.entries(
    batteries.reduce<Record<string, number>>((acc, b) => {
      acc[b.chemistry] = (acc[b.chemistry] || 0) + 1;
      return acc;
    }, {})
  ).map(([name, value]) => ({ name, value }));

  const statusDist = [
    { name: 'Ready', value: availableCount },
    { name: 'Charging', value: chargingCount },
    { name: 'In Drone', value: installedCount },
    { name: 'Inspection', value: inspectionReqCount + maintenanceCount },
    { name: 'Quarantined', value: quarantinedCount },
    { name: 'Verification', value: batteries.filter((b) => evaluateReadiness(b).category === 'Verification Required').length },
  ].filter((d) => d.value > 0);

  const dailyCharging = [
    { day: 'Mon', completed: 14, failed: 1 },
    { day: 'Tue', completed: 18, failed: 0 },
    { day: 'Wed', completed: 16, failed: 2 },
    { day: 'Thu', completed: 21, failed: 1 },
    { day: 'Fri', completed: 19, failed: 0 },
    { day: 'Sat', completed: 12, failed: 0 },
    { day: 'Sun', completed: 15, failed: 1 },
  ];

  const weeklyCharging = [
    { week: 'W48', sessions: 88 },
    { week: 'W49', sessions: 94 },
    { week: 'W50', sessions: 102 },
    { week: 'W51', sessions: 115 },
    { week: 'W52', sessions: 109 },
  ];

  const monthlyCharging = [
    { month: 'Jul', sessions: 290 },
    { month: 'Aug', sessions: 340 },
    { month: 'Sep', sessions: 375 },
    { month: 'Oct', sessions: 412 },
    { month: 'Nov', sessions: 398 },
    { month: 'Dec', sessions: 448 },
  ];

  const socBuckets = [
    { range: '0-25%', count: batteries.filter((b) => b.soc !== null && b.soc <= 25).length },
    { range: '26-50%', count: batteries.filter((b) => b.soc !== null && b.soc > 25 && b.soc <= 50).length },
    { range: '51-75%', count: batteries.filter((b) => b.soc !== null && b.soc > 50 && b.soc <= 75).length },
    { range: '76-100%', count: batteries.filter((b) => b.soc !== null && b.soc > 75).length },
    { range: 'Unknown', count: batteries.filter((b) => b.soc === null).length },
  ];

  const sohBuckets = [
    { range: '<80%', count: batteries.filter((b) => b.soh !== null && b.soh < 80).length },
    { range: '80-89%', count: batteries.filter((b) => b.soh !== null && b.soh >= 80 && b.soh < 90).length },
    { range: '90-95%', count: batteries.filter((b) => b.soh !== null && b.soh >= 90 && b.soh <= 95).length },
    { range: '96-100%', count: batteries.filter((b) => b.soh !== null && b.soh > 95).length },
    { range: 'Unknown', count: batteries.filter((b) => b.soh === null).length },
  ];

  const cycleDist = batteries.map((b) => ({ id: b.id.slice(-4), cycles: b.cycleCount }));

  const stationUtil = stations.map((s) => ({
    name: s.id,
    active: sessions.filter((ses) => ses.stationId === s.id && ses.status === 'Active').length,
    capacity: s.bayCount,
  }));

  const chargeOutcomeStats = [
    { name: 'Completed', value: results.filter((r) => r.outcome === 'Completed' && !r.isDuplicate).length },
    { name: 'Failed', value: results.filter((r) => r.outcome === 'Failed').length },
    { name: 'Interrupted', value: results.filter((r) => r.outcome === 'Interrupted').length },
    { name: 'Duplicate', value: results.filter((r) => r.isDuplicate).length },
  ].filter((d) => d.value > 0);

  const quarantineStats = [
    { month: 'Sep', holds: 2, released: 2 },
    { month: 'Oct', holds: 3, released: 2 },
    { month: 'Nov', holds: 1, released: 2 },
    { month: 'Dec', holds: holds.filter((h) => h.holdStatus === 'Active').length, released: holds.filter((h) => h.holdStatus === 'Released').length },
  ];

  const activeAlerts = notifications.filter((n) => n.severity === 'error' || n.severity === 'warning').slice(0, 6);

  return (
    <div className="space-y-6">
      <PageHeader
        title="Operations Dashboard"
        moduleTag="MODULE 27"
        subtitle="Real-time overview of battery inventory, charging stations, health metrics, quarantine holds, and alerts."
        actions={
          <>
            <button onClick={() => setRoute('registration')} className={btnPrimary}>
              + Register Battery
            </button>
            <button onClick={() => setRoute('charging-management')} className={btnSecondary}>
              Start Charging
            </button>
          </>
        }
      />

      {/* 3.1: 12 KPI Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 xl:grid-cols-6 gap-3.5">
        <KpiCard title="Total Registered" value={totalRegistered} icon={<Battery className="h-5 w-5" />} accent="navy" onClick={() => setRoute('inventory')} />
        <KpiCard title="Available (Ready)" value={availableCount} icon={<CheckCircle2 className="h-5 w-5" />} accent="green" onClick={() => setRoute('readiness')} />
        <KpiCard title="In Storage" value={inStorageCount} icon={<Package className="h-5 w-5" />} accent="green" onClick={() => setRoute('custody')} />
        <KpiCard title="Installed in Drones" value={installedCount} icon={<Plane className="h-5 w-5" />} accent="blue" onClick={() => setRoute('custody')} />
        <KpiCard title="Currently Charging" value={chargingCount} icon={<Zap className="h-5 w-5" />} accent="blue" onClick={() => setRoute('charging-sessions')} />
        <KpiCard title="Under Maintenance" value={maintenanceCount} icon={<Wrench className="h-5 w-5" />} accent="orange" onClick={() => setRoute('maintenance')} />
        <KpiCard title="Quarantined" value={quarantinedCount} icon={<ShieldAlert className="h-5 w-5" />} accent="red" onClick={() => setRoute('quarantine')} />
        <KpiCard title="Inspection Required" value={inspectionReqCount} icon={<ClipboardCheck className="h-5 w-5" />} accent="orange" onClick={() => setRoute('maintenance')} />
        <KpiCard title="Charging Stations" value={totalStations} icon={<Server className="h-5 w-5" />} accent="blue" onClick={() => setRoute('charging-stations')} />
        <KpiCard title="Active Sessions" value={activeSessionsCount} icon={<Activity className="h-5 w-5" />} accent="blue" onClick={() => setRoute('charging-sessions')} />
        <KpiCard title="Failed Sessions" value={failedSessionsCount} icon={<XCircle className="h-5 w-5" />} accent="red" onClick={() => setRoute('charging-history')} />
        <KpiCard title="Recorded Cycles" value={totalCycles} icon={<RefreshCw className="h-5 w-5" />} accent="grey" onClick={() => setRoute('charging-history')} />
      </div>

      {/* 3.4: Alerts Banner */}
      <Card
        title="Active Operational Alerts"
        subtitle="Charging failures, abnormal measurements, stale telemetry, quarantine restrictions, and hardware faults"
        actions={
          <button onClick={() => setRoute('notifications')} className="text-xs font-semibold text-blue-600 hover:underline">
            View all alerts →
          </button>
        }
      >
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-3">
          {activeAlerts.map((a) => (
            <div
              key={a.id}
              onClick={() => (a.relatedId?.startsWith('BAT-') ? openBatteryProfile(a.relatedId) : setRoute('notifications'))}
              className={`rounded-xl border p-3.5 cursor-pointer transition-colors ${
                a.severity === 'error'
                  ? 'border-red-200 bg-red-50/70 hover:bg-red-50'
                  : 'border-amber-200 bg-amber-50/70 hover:bg-amber-50'
              }`}
            >
              <div className="flex items-start gap-2.5">
                <AlertTriangle className={`h-4 w-4 shrink-0 mt-0.5 ${a.severity === 'error' ? 'text-red-600' : 'text-amber-600'}`} />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between gap-2">
                    <p className="text-xs font-semibold text-slate-900 truncate">{a.title}</p>
                    <StatusBadge label={a.category} tone={a.severity === 'error' ? 'red' : 'orange'} dot={false} />
                  </div>
                  <p className="mt-1 text-xs text-slate-700 line-clamp-2">{a.message}</p>
                  <p className="mt-1.5 flex items-center gap-1 text-[10px] text-slate-500">
                    <Clock className="h-3 w-3" /> {formatDateTime(a.timestamp)}
                  </p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </Card>

      {/* 3.2: 12 Dashboard Charts */}
      <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4">
        <Card title="1. Battery Inventory Distribution" subtitle="By location category">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={inventoryByLocation}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#2563eb" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="2. Battery Chemistry Distribution" subtitle="Registered packs by chemistry">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chemCounts} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label>
                  {chemCounts.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="3. Battery Status Distribution" subtitle="Evaluated readiness & state">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={statusDist} dataKey="value" nameKey="name" cx="50%" cy="50%" innerRadius={42} outerRadius={72} label>
                  {statusDist.map((_, i) => <Cell key={i} fill={PIE_COLORS[i % PIE_COLORS.length]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="4. Daily Charging Activity" subtitle="Last 7 days (completed vs failed)">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={dailyCharging}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="day" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="completed" fill="#10b981" radius={[3, 3, 0, 0]} />
                <Bar dataKey="failed" fill="#ef4444" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="5. Weekly Charging Activity" subtitle="Sessions per week">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <AreaChart data={weeklyCharging}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="week" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Area type="monotone" dataKey="sessions" stroke="#2563eb" fill="#dbeafe" strokeWidth={2} />
              </AreaChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="6. Monthly Charging Activity" subtitle="6-month trend">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={monthlyCharging}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Line type="monotone" dataKey="sessions" stroke="#0f172a" strokeWidth={2.5} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="7. State of Charge (SoC) Distribution" subtitle="Missing telemetry shown as Unknown">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={socBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#0ea5e9" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="8. State of Health (SoH) Distribution" subtitle="Pack health bands">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={sohBuckets}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="range" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="count" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="9. Battery Cycle Count Distribution" subtitle="By pack ID suffix">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cycleDist}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="id" tick={{ fontSize: 10 }} />
                <YAxis tick={{ fontSize: 11 }} />
                <Tooltip />
                <Bar dataKey="cycles" fill="#6366f1" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="10. Charging Station Utilization" subtitle="Active sessions vs total bays">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={stationUtil}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="name" tick={{ fontSize: 10 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="active" fill="#2563eb" radius={[3, 3, 0, 0]} />
                <Bar dataKey="capacity" fill="#cbd5e1" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="11. Charging Success &amp; Failure Stats" subtitle="Recorded outcomes">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={chargeOutcomeStats} dataKey="value" nameKey="name" cx="50%" cy="50%" outerRadius={72} label>
                  {chargeOutcomeStats.map((_, i) => <Cell key={i} fill={['#10b981', '#ef4444', '#f59e0b', '#64748b'][i % 4]} />)}
                </Pie>
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        <Card title="12. Battery Quarantine Statistics" subtitle="Holds placed vs released">
          <div className="h-56">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={quarantineStats}>
                <CartesianGrid strokeDasharray="3 3" stroke="#e2e8f0" />
                <XAxis dataKey="month" tick={{ fontSize: 11 }} />
                <YAxis allowDecimals={false} tick={{ fontSize: 11 }} />
                <Tooltip />
                <Legend wrapperStyle={{ fontSize: 11 }} />
                <Bar dataKey="holds" fill="#ef4444" radius={[3, 3, 0, 0]} />
                <Bar dataKey="released" fill="#10b981" radius={[3, 3, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* 3.3: Recent Activity Feeds */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-4">
        <Card title="Recent Battery Movements" subtitle="Latest custody transfers">
          <div className="space-y-3">
            {custodyMovements.slice(0, 4).map((m) => (
              <div key={m.id} className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                <div className="min-w-0">
                  <button onClick={() => openBatteryProfile(m.batteryId)} className="text-xs font-semibold text-blue-600 hover:underline font-mono">
                    {m.batteryId}
                  </button>
                  <p className="text-xs text-slate-600 truncate">
                    {m.previousLocation} → <span className="font-medium text-slate-800">{m.destinationLocation}</span>
                  </p>
                  <p className="text-[10px] text-slate-400">{m.newCustodian} · {formatDateTime(m.timestamp)}</p>
                </div>
                <StatusBadge label={m.id.slice(-4)} tone="blue" dot={false} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Charging &amp; Maintenance" subtitle="Sessions, outcomes &amp; inspections">
          <div className="space-y-3">
            {results.slice(0, 3).map((r) => (
              <div key={r.id} className="flex items-start justify-between gap-2 border-b border-slate-100 pb-2.5">
                <div className="min-w-0">
                  <button onClick={() => openBatteryProfile(r.batteryId)} className="text-xs font-semibold text-blue-600 hover:underline font-mono">
                    {r.batteryId}
                  </button>
                  <p className="text-xs text-slate-600 truncate">{r.chargerId} · {r.durationMin} min ({r.measuredState})</p>
                  <p className="text-[10px] text-slate-400">{formatDateTime(r.endTime)}</p>
                </div>
                <StatusBadge label={r.isDuplicate ? 'Duplicate' : r.outcome} />
              </div>
            ))}
            {inspections.slice(0, 1).map((ins) => (
              <div key={ins.id} className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <span className="text-xs font-semibold text-slate-800">{ins.id} · {ins.batteryId}</span>
                  <p className="text-xs text-slate-600 truncate">{ins.disposition}</p>
                </div>
                <StatusBadge label={ins.status} />
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent User &amp; System Audit" subtitle="Immutable operational log">
          <div className="space-y-3">
            {auditEvents.slice(0, 4).map((a) => (
              <div key={a.id} className="border-b border-slate-100 pb-2.5 last:border-0 last:pb-0">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-semibold text-slate-800 font-mono">{a.action}</span>
                  <span className="text-[10px] text-slate-400">{formatDateTime(a.timestamp)}</span>
                </div>
                <p className="text-xs text-slate-600 truncate">{a.userName} ({a.userRole}) — {a.recordId}</p>
              </div>
            ))}
          </div>
        </Card>
      </div>
    </div>
  );
};
