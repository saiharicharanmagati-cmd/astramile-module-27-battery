import React from 'react';
import { Server, Zap, Wifi, WifiOff, AlertTriangle } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { Card, PageHeader, StatusBadge, formatDateTime } from '../components/ui/Primitives';

export const ChargingStationsPage: React.FC = () => {
  const { stations, bays, openBatteryProfile } = useApp();

  return (
    <div className="space-y-5">
      <PageHeader
        title="Charging Stations & Bays"
        moduleTag="MODULE 27.03"
        subtitle="Individually identifiable charging stations, paired chargers, occupancy states, and communication health."
      />

      {/* Station Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {stations.map((stn) => (
          <Card key={stn.id}>
            <div className="flex items-start justify-between gap-2">
              <div className="flex items-center gap-2.5">
                <div className="rounded-lg bg-slate-900 p-2 text-blue-300">
                  <Server className="h-5 w-5" />
                </div>
                <div>
                  <p className="font-mono text-xs font-bold text-slate-900">{stn.id}</p>
                  <p className="text-sm font-semibold text-slate-800">{stn.name}</p>
                </div>
              </div>
              <StatusBadge label={stn.communicationStatus} />
            </div>

            <div className="mt-4 grid grid-cols-2 gap-2 text-xs text-slate-600 border-t border-slate-100 pt-3">
              <div><span className="text-slate-400 block">Site</span><strong className="text-slate-800">{stn.siteId}</strong></div>
              <div><span className="text-slate-400 block">Location</span><strong className="text-slate-800">{stn.location}</strong></div>
              <div><span className="text-slate-400 block">Bays / Chargers</span><strong className="text-slate-800">{stn.bayCount} / {stn.connectedChargers} online</strong></div>
              <div><span className="text-slate-400 block">Operational</span><StatusBadge label={stn.availability} /></div>
            </div>
          </Card>
        ))}
      </div>

      {/* Bay Grid per Station */}
      {stations.map((stn) => {
        const stnBays = bays.filter((b) => b.stationId === stn.id);
        return (
          <Card key={stn.id} title={`${stn.id} — Charging Bays`} subtitle={`${stn.location} · ${stnBays.length} bays`}>
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
              {stnBays.map((bay) => {
                const borderColor =
                  bay.status === 'Charging'
                    ? 'border-blue-300 bg-blue-50/40'
                    : bay.status === 'Fault Detected'
                    ? 'border-red-300 bg-red-50/40'
                    : bay.status === 'Unavailable'
                    ? 'border-slate-300 bg-slate-100/70'
                    : bay.status === 'Completed'
                    ? 'border-emerald-300 bg-emerald-50/40'
                    : 'border-slate-200 bg-white';
                return (
                  <div key={bay.id} className={`rounded-xl border p-4 space-y-2.5 ${borderColor}`}>
                    <div className="flex items-center justify-between">
                      <span className="font-mono text-sm font-bold text-slate-900">{bay.id}</span>
                      <StatusBadge label={bay.status} />
                    </div>
                    <div className="text-xs space-y-1 text-slate-600">
                      <p>Charger: <span className="font-mono font-semibold text-slate-800">{bay.chargerId}</span></p>
                      <p>Occupancy: <strong>{bay.occupancy}</strong></p>
                      <p>
                        Battery:{' '}
                        {bay.batteryId ? (
                          <button onClick={() => openBatteryProfile(bay.batteryId!)} className="font-mono font-semibold text-blue-600 hover:underline">
                            {bay.batteryId}
                          </button>
                        ) : (
                          <span className="text-slate-400">None</span>
                        )}
                      </p>
                      <p>Session: <span className="font-mono">{bay.sessionId || '—'}</span></p>
                    </div>
                    <div className="flex items-center gap-1.5 pt-2 border-t border-slate-200/70 text-[10px] text-slate-500">
                      {bay.status === 'Unavailable' ? (
                        <WifiOff className="h-3 w-3 text-slate-400" />
                      ) : bay.status === 'Fault Detected' ? (
                        <AlertTriangle className="h-3 w-3 text-red-500" />
                      ) : bay.status === 'Charging' ? (
                        <Zap className="h-3 w-3 text-blue-500" />
                      ) : (
                        <Wifi className="h-3 w-3 text-emerald-500" />
                      )}
                      <span>Last comm: {formatDateTime(bay.lastCommunicationTime)}</span>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>
        );
      })}
    </div>
  );
};
