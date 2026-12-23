import React, { createContext, useContext, useEffect, useState } from 'react';
import {
  INITIAL_AUDIT_EVENTS,
  INITIAL_BATTERIES,
  INITIAL_BAYS,
  INITIAL_CHEMISTRY_PROFILES,
  INITIAL_COMPATIBILITY,
  INITIAL_CONDITION_SAMPLES,
  INITIAL_CUSTODY_MOVEMENTS,
  INITIAL_HARDWARE,
  INITIAL_HOLDS,
  INITIAL_INSPECTIONS,
  INITIAL_LOGIN_HISTORY,
  INITIAL_NOTIFICATIONS,
  INITIAL_RESULTS,
  INITIAL_SESSIONS,
  INITIAL_SETTINGS,
  INITIAL_STATIONS,
  INITIAL_USERS,
  ROLE_PERMISSIONS,
} from '../data/seedData';
import type {
  AppNotification,
  AuditEvent,
  BatteryPack,
  ChargeResult,
  ChargeSession,
  ChargingBay,
  ChargingOutcome,
  ChargingStation,
  ChemistryProfile,
  CompatibilityProfile,
  ConditionSample,
  CustodyMovement,
  HardwareDevice,
  InspectionRecord,
  LocationCategory,
  LoginHistoryEntry,
  MaintenanceDisposition,
  NavRoute,
  OrganizationSettings,
  QuarantineHold,
  QuarantineReason,
  ReadinessCategory,
  UserAccount,
  UserRole,
} from '../types';

export interface ReadinessEvaluation {
  category: ReadinessCategory;
  reasons: string[];
  sourceFreshMinutes: number | null;
  isStale: boolean;
  compatibilityApproved: boolean;
  activeHold: QuarantineHold | undefined;
  openSession: ChargeSession | undefined;
}

interface ActionResult {
  ok: boolean;
  message: string;
  id?: string;
}

interface AppContextType {
  // Auth & Navigation
  currentUser: UserAccount | null;
  login: (identifier: string, password: string, mfaCode?: string) => ActionResult;
  logout: () => void;
  route: NavRoute;
  setRoute: (r: NavRoute) => void;
  selectedBatteryId: string;
  openBatteryProfile: (id: string) => void;
  globalSearch: string;
  setGlobalSearch: (s: string) => void;
  hasPermission: (perm: string) => boolean;

  // Domain Data
  batteries: BatteryPack[];
  chemistryProfiles: ChemistryProfile[];
  compatibilityProfiles: CompatibilityProfile[];
  custodyMovements: CustodyMovement[];
  stations: ChargingStation[];
  bays: ChargingBay[];
  sessions: ChargeSession[];
  results: ChargeResult[];
  conditionSamples: ConditionSample[];
  holds: QuarantineHold[];
  inspections: InspectionRecord[];
  hardware: HardwareDevice[];
  notifications: AppNotification[];
  users: UserAccount[];
  loginHistory: LoginHistoryEntry[];
  auditEvents: AuditEvent[];
  settings: OrganizationSettings;

  // Helpers
  evaluateReadiness: (battery: BatteryPack) => ReadinessEvaluation;
  nextBatteryId: () => string;

  // Actions
  registerBattery: (data: Omit<BatteryPack, 'id' | 'registrationDate' | 'registeredBy' | 'identityStatus' | 'custodyStatus' | 'chargingStatus' | 'conditionStatus' | 'maintenanceRestriction' | 'voltage' | 'current' | 'temperature' | 'soc' | 'soh' | 'cycleCount' | 'faultCode' | 'measurementTimestamp' | 'serverReceiptTimestamp' | 'dataSource' | 'dataSourceId' | 'lastVerifiedCharge'>) => ActionResult;
  updateBattery: (id: string, patch: Partial<BatteryPack>, reason: string) => ActionResult;
  deactivateBattery: (id: string, reason: string) => ActionResult;
  recordCustodyMovement: (input: {
    batteryId: string;
    newCustodian: string;
    destinationLocation: LocationCategory;
    equipmentId?: string;
    reason: string;
    authorizedBy: string;
    remarks: string;
  }) => ActionResult;
  startChargeSession: (input: {
    batteryId: string;
    stationId: string;
    bayId: string;
    chargerId: string;
    hardwareObservation: string;
  }) => ActionResult;
  submitChargeResult: (input: {
    sessionId: string;
    outcome: ChargingOutcome;
    finalVoltage: number | null;
    finalCurrent: number | null;
    temperature: number | null;
    reportedSoc: number | null;
    reportedSoh: number | null;
    measuredState: string;
    receiptId: string;
    evidenceRef: string;
    incrementCycle: boolean;
  }) => ActionResult;
  createQuarantineHold: (input: {
    batteryId: string;
    faultCategory: QuarantineReason;
    faultDescription: string;
    evidenceRef: string;
    restrictionType: QuarantineHold['restrictionType'];
    assignedTechnician?: string;
    technicianRemarks: string;
  }) => ActionResult;
  releaseQuarantineHold: (input: {
    holdId: string;
    inspectionReport: string;
    decision: MaintenanceDisposition;
    remarks: string;
  }) => ActionResult;
  addInspection: (input: Omit<InspectionRecord, 'id'>) => ActionResult;
  registerHardware: (input: Omit<HardwareDevice, 'lastCommunication'>) => ActionResult;
  addCompatibility: (input: Omit<CompatibilityProfile, 'id' | 'verificationDate'>) => ActionResult;
  addUser: (input: Omit<UserAccount, 'id' | 'lastLogin'>) => ActionResult;
  toggleUserStatus: (userId: string) => void;
  markNotificationRead: (id: string) => void;
  markAllNotificationsRead: () => void;
  updateSettings: (patch: Partial<OrganizationSettings>) => void;
  resetDemoData: () => void;
}

const STORAGE_KEY = 'astramile_m27_state_v1';

const AppContext = createContext<AppContextType | null>(null);

export const AppProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const loadSaved = <T,>(key: string, fallback: T): T => {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) return fallback;
      const parsed = JSON.parse(raw);
      return parsed[key] !== undefined ? parsed[key] : fallback;
    } catch {
      return fallback;
    }
  };

  const [currentUser, setCurrentUser] = useState<UserAccount | null>(() => loadSaved('currentUser', null));
  const [route, setRoute] = useState<NavRoute>('dashboard');
  const [selectedBatteryId, setSelectedBatteryId] = useState<string>('BAT-2026-0001');
  const [globalSearch, setGlobalSearch] = useState('');

  const [batteries, setBatteries] = useState<BatteryPack[]>(() => loadSaved('batteries', INITIAL_BATTERIES));
  const [chemistryProfiles] = useState<ChemistryProfile[]>(INITIAL_CHEMISTRY_PROFILES);
  const [compatibilityProfiles, setCompatibilityProfiles] = useState<CompatibilityProfile[]>(() => loadSaved('compatibilityProfiles', INITIAL_COMPATIBILITY));
  const [custodyMovements, setCustodyMovements] = useState<CustodyMovement[]>(() => loadSaved('custodyMovements', INITIAL_CUSTODY_MOVEMENTS));
  const [stations] = useState<ChargingStation[]>(INITIAL_STATIONS);
  const [bays, setBays] = useState<ChargingBay[]>(() => loadSaved('bays', INITIAL_BAYS));
  const [sessions, setSessions] = useState<ChargeSession[]>(() => loadSaved('sessions', INITIAL_SESSIONS));
  const [results, setResults] = useState<ChargeResult[]>(() => loadSaved('results', INITIAL_RESULTS));
  const [conditionSamples] = useState<ConditionSample[]>(INITIAL_CONDITION_SAMPLES);
  const [holds, setHolds] = useState<QuarantineHold[]>(() => loadSaved('holds', INITIAL_HOLDS));
  const [inspections, setInspections] = useState<InspectionRecord[]>(() => loadSaved('inspections', INITIAL_INSPECTIONS));
  const [hardware, setHardware] = useState<HardwareDevice[]>(() => loadSaved('hardware', INITIAL_HARDWARE));
  const [notifications, setNotifications] = useState<AppNotification[]>(() => loadSaved('notifications', INITIAL_NOTIFICATIONS));
  const [users, setUsers] = useState<UserAccount[]>(() => loadSaved('users', INITIAL_USERS));
  const [loginHistory, setLoginHistory] = useState<LoginHistoryEntry[]>(() => loadSaved('loginHistory', INITIAL_LOGIN_HISTORY));
  const [auditEvents, setAuditEvents] = useState<AuditEvent[]>(() => loadSaved('auditEvents', INITIAL_AUDIT_EVENTS));
  const [settings, setSettings] = useState<OrganizationSettings>(() => loadSaved('settings', INITIAL_SETTINGS));

  useEffect(() => {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          currentUser,
          batteries,
          compatibilityProfiles,
          custodyMovements,
          bays,
          sessions,
          results,
          holds,
          inspections,
          hardware,
          notifications,
          users,
          loginHistory,
          auditEvents,
          settings,
        })
      );
    } catch {
      // ignore storage quota errors
    }
  }, [currentUser, batteries, compatibilityProfiles, custodyMovements, bays, sessions, results, holds, inspections, hardware, notifications, users, loginHistory, auditEvents, settings]);

  const nowIso = () => new Date().toISOString();

  const appendAudit = (action: string, entityType: string, recordId: string, previousValue: string, updatedValue: string, authorizationInfo = 'Role-verified session', approvalInfo?: string) => {
    const actor = currentUser ?? users[0];
    const evt: AuditEvent = {
      id: `AUD-${Math.floor(10000 + Math.random() * 89999)}`,
      userId: actor.id,
      userName: actor.name,
      userRole: actor.role,
      action,
      entityType,
      recordId,
      previousValue,
      updatedValue,
      timestamp: nowIso(),
      ipAddress: '10.42.8.14',
      authorizationInfo,
      approvalInfo,
    };
    setAuditEvents((prev) => [evt, ...prev]);
  };

  const pushNotification = (title: string, message: string, severity: AppNotification['severity'], category: string, targetRoles: UserRole[], relatedId?: string) => {
    const n: AppNotification = {
      id: `NTF-${Date.now().toString().slice(-5)}`,
      title,
      message,
      severity,
      category,
      timestamp: nowIso(),
      read: false,
      targetRoles,
      relatedId,
    };
    setNotifications((prev) => [n, ...prev]);
  };

  const hasPermission = (perm: string) => {
    if (!currentUser) return false;
    const perms = ROLE_PERMISSIONS[currentUser.role] || [];
    return perms.includes('all') || perms.includes(perm);
  };

  const openBatteryProfile = (id: string) => {
    setSelectedBatteryId(id);
    setRoute('battery-details');
  };

  const login = (identifier: string, password: string, mfaCode?: string): ActionResult => {
    const user = users.find(
      (u) => u.username.toLowerCase() === identifier.trim().toLowerCase() || u.email.toLowerCase() === identifier.trim().toLowerCase()
    );
    if (!user || !password.trim()) {
      return { ok: false, message: 'Invalid username/email or password.' };
    }
    if (user.status !== 'Active') {
      return { ok: false, message: `Account is ${user.status}. Contact Administrator.` };
    }
    if (user.mfaEnabled && mfaCode !== undefined && mfaCode.trim().length > 0 && mfaCode.trim().length !== 6) {
      return { ok: false, message: 'MFA code must be 6 digits.' };
    }
    setCurrentUser(user);
    setLoginHistory((prev) => [
      {
        id: `LOG-${Date.now().toString().slice(-4)}`,
        userId: user.id,
        username: user.username,
        role: user.role,
        timestamp: nowIso(),
        ipAddress: '10.42.8.14',
        status: user.mfaEnabled ? 'MFA Verified' : 'Success',
      },
      ...prev,
    ]);
    // Redirect according to role
    const roleDefault: Record<UserRole, NavRoute> = {
      Administrator: 'dashboard',
      'Battery Inventory Officer': 'inventory',
      'Battery Technician': 'maintenance',
      'Charging Station Operator': 'charging-management',
      'Hardware Engineer': 'hardware',
      'Maintenance Authority': 'quarantine',
      'Fleet Manager': 'readiness',
      Auditor: 'audit-logs',
    };
    setRoute(roleDefault[user.role] || 'dashboard');
    return { ok: true, message: `Welcome back, ${user.name}.` };
  };

  const logout = () => {
    setCurrentUser(null);
  };

  const nextBatteryId = () => {
    const maxNum = batteries.reduce((acc, b) => {
      const m = b.id.match(/(\d+)$/);
      return m ? Math.max(acc, parseInt(m[1], 10)) : acc;
    }, 0);
    return `BAT-2026-${String(maxNum + 1).padStart(4, '0')}`;
  };

  const evaluateReadiness = (battery: BatteryPack): ReadinessEvaluation => {
    const reasons: string[] = [];
    const activeHold = holds.find((h) => h.batteryId === battery.id && h.holdStatus === 'Active');
    const openSession = sessions.find((s) => s.batteryId === battery.id && s.status === 'Active');
    const compat = compatibilityProfiles.find(
      (c) =>
        c.batteryModel === battery.model &&
        c.compatibleEquipment === battery.compatibleEquipmentRef &&
        c.approvalStatus === 'Approved'
    );

    // Reference anchor for consistent demo freshness calculation
    const refNow = new Date('2026-12-23T10:40:00Z').getTime();
    let sourceFreshMinutes: number | null = null;
    if (battery.measurementTimestamp) {
      const t = new Date(battery.measurementTimestamp).getTime();
      if (!isNaN(t)) {
        sourceFreshMinutes = Math.max(0, Math.round((refNow - t) / 60000));
        // If user just created a sample in live browser time, clamp cleanly
        if (sourceFreshMinutes > 100000) sourceFreshMinutes = 1;
      }
    }
    const isStale = sourceFreshMinutes === null || sourceFreshMinutes > settings.staleThresholdMinutes;

    // Strict Module 27.06 precedence:
    if (activeHold || battery.maintenanceRestriction === 'Quarantined') {
      reasons.push(activeHold ? `Active quarantine hold ${activeHold.id}: ${activeHold.faultCategory}.` : 'Active quarantine restriction prevents issue, reservation, and reuse.');
      if (battery.soc === 100) {
        reasons.push('Note: Reported 100% SoC does NOT override an active quarantine hold.');
      }
      return { category: 'Quarantined', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
    }
    if (openSession || battery.chargingStatus === 'Charging') {
      reasons.push(`Active charging session ${openSession ? openSession.id : ''} must complete and be verified.`);
      return { category: 'Charging Record Open', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
    }
    if (battery.maintenanceRestriction === 'Inspection Required' || battery.maintenanceRestriction === 'Maintenance Required') {
      reasons.push(`Maintenance restriction active: ${battery.maintenanceRestriction}.`);
      return { category: 'Inspection Required', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
    }
    if (battery.currentLocation !== 'Battery Storage' || battery.custodyStatus !== 'In Storage') {
      reasons.push(`Battery is currently at "${battery.currentLocation}" (${battery.custodyStatus}), not available in storage.`);
      return { category: 'Not Available in Storage', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
    }
    if (
      battery.identityStatus !== 'Verified' ||
      battery.voltage === null ||
      battery.temperature === null ||
      battery.soc === null ||
      isStale ||
      !compat ||
      !battery.lastVerifiedCharge
    ) {
      if (battery.identityStatus !== 'Verified') reasons.push('Battery identity is pending verification.');
      if (battery.voltage === null || battery.temperature === null || battery.soc === null) reasons.push('Missing verified hardware measurements.');
      if (isStale) reasons.push(`Measurement data is stale (${sourceFreshMinutes ?? 'Unknown'} min old; threshold ${settings.staleThresholdMinutes} min).`);
      if (!compat) reasons.push('No approved equipment compatibility profile matched.');
      if (!battery.lastVerifiedCharge) reasons.push('No verified charging result recorded.');
      return { category: 'Verification Required', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
    }

    reasons.push('Identity verified, in storage, fresh telemetry, approved compatibility, no active holds or open sessions.');
    return { category: 'Readiness Criteria Satisfied', reasons, sourceFreshMinutes, isStale, compatibilityApproved: !!compat, activeHold, openSession };
  };

  const registerBattery: AppContextType['registerBattery'] = (data) => {
    if (!data.serialNumber.trim()) {
      return { ok: false, message: 'Manufacturer Serial Number is required.' };
    }
    if (batteries.some((b) => b.serialNumber.toLowerCase() === data.serialNumber.trim().toLowerCase())) {
      return { ok: false, message: `Validation failed: Duplicate serial number "${data.serialNumber}" rejected.` };
    }
    const compatMatch = compatibilityProfiles.find(
      (c) =>
        c.compatibleEquipment === data.compatibleEquipmentRef &&
        c.compatibleCharger === data.compatibleChargerRef &&
        c.approvalStatus !== 'Rejected'
    );
    if (!compatMatch && compatibilityProfiles.length > 0) {
      // Softly check exact references
      const knownEquip = compatibilityProfiles.some((c) => c.compatibleEquipment === data.compatibleEquipmentRef);
      if (!knownEquip) {
        return { ok: false, message: `Validation failed: Incompatible or unapproved equipment reference "${data.compatibleEquipmentRef}".` };
      }
    }
    const id = nextBatteryId();
    const newPack: BatteryPack = {
      ...data,
      id,
      serialNumber: data.serialNumber.trim(),
      registrationDate: new Date().toISOString().slice(0, 10),
      registeredBy: currentUser?.name || 'System',
      identityStatus: 'Verified',
      custodyStatus: data.currentLocation === 'Battery Storage' ? 'In Storage' : 'In Inspection',
      chargingStatus: 'Idle',
      conditionStatus: 'Unknown',
      maintenanceRestriction: 'None',
      voltage: null,
      current: null,
      temperature: null,
      soc: null,
      soh: null,
      cycleCount: 0,
      faultCode: null,
      measurementTimestamp: null,
      serverReceiptTimestamp: null,
      dataSource: null,
      dataSourceId: null,
      lastVerifiedCharge: null,
    };
    setBatteries((prev) => [newPack, ...prev]);
    appendAudit('BATTERY_REGISTERED', 'battery_packs', id, 'None', `SN: ${newPack.serialNumber}, Model: ${newPack.model}`);
    pushNotification('New Battery Registered', `${id} (${newPack.model}) registered at ${newPack.siteId}.`, 'success', 'Registration', ['Administrator', 'Battery Inventory Officer', 'Fleet Manager'], id);
    return { ok: true, message: `Battery ${id} registered successfully.`, id };
  };

  const updateBattery: AppContextType['updateBattery'] = (id, patch, reason) => {
    const existing = batteries.find((b) => b.id === id);
    if (!existing) return { ok: false, message: 'Battery not found.' };
    setBatteries((prev) => prev.map((b) => (b.id === id ? { ...b, ...patch } : b)));
    appendAudit('BATTERY_UPDATED', 'battery_packs', id, existing.remarks, `${reason}: ${JSON.stringify(patch)}`);
    return { ok: true, message: `Battery ${id} updated.` };
  };

  const deactivateBattery: AppContextType['deactivateBattery'] = (id, reason) => {
    const existing = batteries.find((b) => b.id === id);
    if (!existing) return { ok: false, message: 'Battery not found.' };
    if (sessions.some((s) => s.batteryId === id && s.status === 'Active')) {
      return { ok: false, message: 'Cannot deactivate battery with an active charging session.' };
    }
    setBatteries((prev) =>
      prev.map((b) =>
        b.id === id
          ? { ...b, registrationStatus: 'Retired', maintenanceRestriction: 'Retired', custodyStatus: 'Decommissioned' }
          : b
      )
    );
    appendAudit('BATTERY_DEACTIVATED', 'battery_packs', id, existing.registrationStatus, `Retired (${reason})`);
    return { ok: true, message: `Battery ${id} marked Retired per retention policy.` };
  };

  const recordCustodyMovement: AppContextType['recordCustodyMovement'] = (input) => {
    const bat = batteries.find((b) => b.id === input.batteryId);
    if (!bat) return { ok: false, message: 'Battery not found.' };

    // Conflict validation (Section 7.4 & 23)
    const activeSession = sessions.find((s) => s.batteryId === bat.id && s.status === 'Active');
    if (activeSession && input.destinationLocation === 'Installed in Drone') {
      return { ok: false, message: `Conflict rejected: ${bat.id} has active charging session ${activeSession.id} and cannot be installed in a drone.` };
    }
    const activeHold = holds.find((h) => h.batteryId === bat.id && h.holdStatus === 'Active');
    if (activeHold && input.destinationLocation === 'Installed in Drone') {
      return { ok: false, message: `Quarantine violation rejected: ${bat.id} is under active hold ${activeHold.id}.` };
    }
    if (activeHold && input.destinationLocation === 'Charging Station') {
      return { ok: false, message: `Quarantine violation rejected: ${bat.id} cannot enter charging inventory while quarantined.` };
    }

    const movId = `MOV-2026-${String(custodyMovements.length + 415).padStart(4, '0')}`;
    const mov: CustodyMovement = {
      id: movId,
      batteryId: bat.id,
      previousCustodian: bat.currentCustodian,
      newCustodian: input.newCustodian,
      previousLocation: bat.currentLocation,
      destinationLocation: input.destinationLocation,
      equipmentId: input.equipmentId,
      reason: input.reason,
      authorizedBy: input.authorizedBy,
      timestamp: nowIso(),
      remarks: input.remarks,
    };

    const nextCustodyStatus: BatteryPack['custodyStatus'] =
      input.destinationLocation === 'Installed in Drone'
        ? 'Installed in Drone'
        : input.destinationLocation === 'Charging Station'
        ? 'In Charging'
        : input.destinationLocation === 'Maintenance Facility'
        ? 'In Maintenance'
        : input.destinationLocation === 'Inspection Area'
        ? 'In Inspection'
        : 'In Storage';

    setCustodyMovements((prev) => [mov, ...prev]);
    setBatteries((prev) =>
      prev.map((b) =>
        b.id === bat.id
          ? {
              ...b,
              currentLocation: input.destinationLocation,
              currentCustodian: input.newCustodian,
              custodyStatus: nextCustodyStatus,
              equipmentId: input.destinationLocation === 'Installed in Drone' ? input.equipmentId : undefined,
            }
          : b
      )
    );
    appendAudit('CUSTODY_TRANSFER', 'battery_custody', movId, `${bat.currentLocation} (${bat.currentCustodian})`, `${input.destinationLocation} (${input.newCustodian})`, `Authorized by ${input.authorizedBy}`);
    pushNotification('Custody Transfer Recorded', `${bat.id} moved from ${bat.currentLocation} to ${input.destinationLocation}.`, 'info', 'Custody', ['Administrator', 'Battery Inventory Officer', 'Fleet Manager'], bat.id);
    return { ok: true, message: `Movement ${movId} recorded for ${bat.id}.`, id: movId };
  };

  const startChargeSession: AppContextType['startChargeSession'] = (input) => {
    const bat = batteries.find((b) => b.id === input.batteryId);
    const bay = bays.find((by) => by.id === input.bayId);
    const chg = hardware.find((h) => h.id === input.chargerId);

    if (!bat) return { ok: false, message: 'Battery not found.' };
    if (!bay) return { ok: false, message: 'Charging bay not found.' };
    if (!chg || !chg.authenticated) {
      return { ok: false, message: `Rejected: Charger "${input.chargerId}" is unregistered or unauthenticated.` };
    }
    if (holds.some((h) => h.batteryId === bat.id && h.holdStatus === 'Active')) {
      return { ok: false, message: `Rejected: ${bat.id} is quarantined and cannot be charged.` };
    }
    if (bat.custodyStatus === 'Installed in Drone') {
      return { ok: false, message: `Custody conflict: ${bat.id} is currently installed in a drone.` };
    }
    if (sessions.some((s) => s.batteryId === bat.id && s.status === 'Active')) {
      return { ok: false, message: `Rejected: ${bat.id} already has an open charging session.` };
    }
    if (bay.occupancy === 'Occupied' || sessions.some((s) => s.bayId === bay.id && s.status === 'Active')) {
      return { ok: false, message: `Rejected: Charging bay ${bay.id} is already occupied.` };
    }
    if (bay.status === 'Fault Detected' || bay.status === 'Unavailable') {
      return { ok: false, message: `Rejected: Charging bay ${bay.id} is ${bay.status}.` };
    }

    const sesId = `SES-2026-${String(913 + sessions.length).padStart(4, '0')}`;
    const cycleId = `CYC-${bat.id.replace(/[^0-9]/g, '').slice(-4)}-${String(bat.cycleCount + 1).padStart(3, '0')}`;
    const now = nowIso();

    const newSession: ChargeSession = {
      id: sesId,
      batteryId: bat.id,
      chargerId: input.chargerId,
      stationId: input.stationId,
      bayId: input.bayId,
      cycleId,
      startTime: now,
      endTime: null,
      chargerIdentity: `${chg.modelNumber} (${chg.serialNumber})`,
      hardwareObservation: input.hardwareObservation || 'Initial handshake verified',
      status: 'Active',
      reportedVoltage: bat.voltage,
      reportedCurrent: 10.5,
      reportedTemperature: bat.temperature ?? 28.0,
      reportedSoc: bat.soc ?? 30,
      lastUpdatedTime: now,
    };

    setSessions((prev) => [newSession, ...prev]);
    setBays((prev) =>
      prev.map((by) =>
        by.id === bay.id
          ? { ...by, batteryId: bat.id, occupancy: 'Occupied', status: 'Charging', sessionId: sesId, startTime: now, lastCommunicationTime: now }
          : by
      )
    );
    setBatteries((prev) =>
      prev.map((b) =>
        b.id === bat.id
          ? { ...b, currentLocation: 'Charging Station', custodyStatus: 'In Charging', chargingStatus: 'Charging' }
          : b
      )
    );
    appendAudit('CHARGE_SESSION_STARTED', 'charge_sessions', sesId, `${bay.id}: Available`, `${bay.id}: Charging (${bat.id})`, `Charger ${chg.id} verified`);
    pushNotification('Charging Session Started', `${sesId} started for ${bat.id} on ${bay.id}.`, 'info', 'Charging', ['Charging Station Operator', 'Fleet Manager'], sesId);
    return { ok: true, message: `Charging session ${sesId} started on ${bay.id}.`, id: sesId };
  };

  const submitChargeResult: AppContextType['submitChargeResult'] = (input) => {
    const ses = sessions.find((s) => s.id === input.sessionId);
    if (!ses) return { ok: false, message: 'Charging session not found.' };

    const isDup = results.some((r) => r.receiptId === input.receiptId.trim());
    const now = nowIso();
    const resId = `RES-2026-${String(884 + results.length).padStart(4, '0')}`;
    const durationMin = Math.max(1, Math.round((Date.now() - new Date(ses.startTime).getTime()) / 60000));

    const newResult: ChargeResult = {
      id: resId,
      sessionId: ses.id,
      batteryId: ses.batteryId,
      chargerId: ses.chargerId,
      bayId: ses.bayId,
      startTime: ses.startTime,
      endTime: now,
      durationMin,
      measuredState: input.measuredState,
      finalVoltage: input.finalVoltage,
      finalCurrent: input.finalCurrent,
      temperature: input.temperature,
      reportedSoc: input.reportedSoc,
      reportedSoh: input.reportedSoh,
      outcome: input.outcome,
      cycleId: ses.cycleId,
      chargerIdentity: ses.chargerIdentity,
      serverReceiptTime: now,
      evidenceRef: input.evidenceRef || `EV-${resId}.json`,
      hardwareLogRef: `LOG-${ses.chargerId}-${resId}`,
      verificationStatus: isDup ? 'Duplicate Receipt' : input.outcome === 'Inconsistent' || input.outcome === 'Failed' ? 'Inconsistent' : 'Verified',
      receiptId: input.receiptId.trim(),
      isDuplicate: isDup,
      cycleIncremented: !isDup && input.incrementCycle && input.outcome === 'Completed',
    };

    setResults((prev) => [newResult, ...prev]);

    if (isDup) {
      appendAudit('RECEIPT_DEDUPLICATED', 'charger_receipts', input.receiptId, 'Duplicate received', `Stored raw receipt ${resId}; blocked duplicate cycle count`);
      pushNotification('Duplicate Receipt Detected', `Receipt ${input.receiptId} already exists. Stored for audit without double counting cycle.`, 'warning', 'Charging', ['Charging Station Operator', 'Auditor', 'Administrator'], resId);
      return { ok: true, message: `Duplicate receipt ${input.receiptId} logged separately — cycle NOT incremented.`, id: resId };
    }

    setSessions((prev) => prev.map((s) => (s.id === ses.id ? { ...s, status: input.outcome, endTime: now, lastUpdatedTime: now } : s)));
    setBays((prev) =>
      prev.map((by) =>
        by.id === ses.bayId
          ? {
              ...by,
              batteryId: null,
              occupancy: 'Empty',
              status: input.outcome === 'Failed' || input.outcome === 'Inconsistent' ? 'Fault Detected' : 'Completed',
              sessionId: null,
              startTime: null,
              lastCommunicationTime: now,
            }
          : by
      )
    );

    const shouldQuarantine = input.outcome === 'Failed' || input.outcome === 'Inconsistent';
    setBatteries((prev) =>
      prev.map((b) =>
        b.id === ses.batteryId
          ? {
              ...b,
              chargingStatus: input.outcome === 'Completed' ? 'Completed' : input.outcome === 'Failed' ? 'Failed' : input.outcome === 'Interrupted' ? 'Interrupted' : 'Unknown',
              conditionStatus: shouldQuarantine ? 'Abnormal' : 'Healthy',
              maintenanceRestriction: shouldQuarantine ? 'Quarantined' : b.maintenanceRestriction,
              voltage: input.finalVoltage ?? b.voltage,
              current: input.finalCurrent ?? b.current,
              temperature: input.temperature ?? b.temperature,
              soc: input.reportedSoc ?? b.soc,
              soh: input.reportedSoh ?? b.soh,
              cycleCount: newResult.cycleIncremented ? b.cycleCount + 1 : b.cycleCount,
              measurementTimestamp: now,
              serverReceiptTimestamp: now,
              lastVerifiedCharge: input.outcome === 'Completed' ? now : b.lastVerifiedCharge,
            }
          : b
      )
    );

    if (shouldQuarantine) {
      const holdId = `HLD-2026-${String(42 + holds.length).padStart(4, '0')}`;
      setHolds((prev) => [
        {
          id: holdId,
          batteryId: ses.batteryId,
          faultCategory: input.outcome === 'Failed' ? 'Failed Charging Result' : 'Inconsistent Measurements',
          faultDescription: `Auto-quarantined following ${input.outcome} charging result (${resId}): ${input.measuredState}`,
          evidenceRef: newResult.evidenceRef,
          recordedBy: currentUser?.name || 'System',
          recordedTimestamp: now,
          restrictionType: 'Hard Hold - No Issue/Charge',
          holdStatus: 'Active',
          disposition: 'Remain Quarantined',
          technicianRemarks: 'Pending inspection.',
        },
        ...prev,
      ]);
      pushNotification('Auto-Quarantine Triggered', `${ses.batteryId} quarantined due to ${input.outcome} charging result (${resId}).`, 'error', 'Quarantine', ['Administrator', 'Maintenance Authority', 'Battery Technician'], holdId);
    }

    appendAudit('CHARGE_RESULT_RECORDED', 'charge_results', resId, 'Active', `${input.outcome} (${ses.batteryId})`);
    return { ok: true, message: shouldQuarantine ? `Result ${resId} recorded. ${ses.batteryId} auto-quarantined.` : `Result ${resId} recorded.`, id: resId };
  };

  const createQuarantineHold: AppContextType['createQuarantineHold'] = (input) => {
    const bat = batteries.find((b) => b.id === input.batteryId);
    if (!bat) return { ok: false, message: 'Battery not found.' };
    const holdId = `HLD-2026-${String(42 + holds.length).padStart(4, '0')}`;
    const newHold: QuarantineHold = {
      id: holdId,
      batteryId: bat.id,
      faultCategory: input.faultCategory,
      faultDescription: input.faultDescription,
      evidenceRef: input.evidenceRef || 'EV-MANUAL.pdf',
      recordedBy: currentUser?.name || 'System',
      recordedTimestamp: nowIso(),
      restrictionType: input.restrictionType,
      holdStatus: 'Active',
      disposition: 'Remain Quarantined',
      assignedTechnician: input.assignedTechnician,
      technicianRemarks: input.technicianRemarks,
    };
    setHolds((prev) => [newHold, ...prev]);
    setBatteries((prev) =>
      prev.map((b) => (b.id === bat.id ? { ...b, maintenanceRestriction: 'Quarantined', conditionStatus: 'Abnormal' } : b))
    );
    appendAudit('QUARANTINE_CREATED', 'battery_holds', holdId, bat.maintenanceRestriction, `Quarantined (${input.faultCategory})`);
    pushNotification('Battery Quarantined', `${bat.id} placed under ${input.restrictionType} (${input.faultCategory}).`, 'error', 'Quarantine', ['Administrator', 'Maintenance Authority', 'Battery Technician', 'Fleet Manager'], holdId);
    return { ok: true, message: `Quarantine hold ${holdId} created for ${bat.id}.`, id: holdId };
  };

  const releaseQuarantineHold: AppContextType['releaseQuarantineHold'] = (input) => {
    if (!hasPermission('release_quarantine')) {
      return { ok: false, message: 'Unauthorized: Only Maintenance Authority or Administrator can release quarantine holds.' };
    }
    const hold = holds.find((h) => h.id === input.holdId);
    if (!hold) return { ok: false, message: 'Hold not found.' };
    const now = nowIso();
    setHolds((prev) =>
      prev.map((h) =>
        h.id === hold.id
          ? {
              ...h,
              holdStatus: 'Released',
              disposition: input.decision,
              releaseRequest: {
                inspectionReport: input.inspectionReport,
                decision: input.decision,
                approver: currentUser?.name || 'Maintenance Authority',
                approvalTimestamp: now,
                remarks: input.remarks,
              },
            }
          : h
      )
    );
    const nextRestriction: BatteryPack['maintenanceRestriction'] =
      input.decision === 'Accepted After Inspection'
        ? 'None'
        : input.decision === 'Retire or Dispose'
        ? 'Retired'
        : input.decision === 'Maintenance Required'
        ? 'Maintenance Required'
        : 'Inspection Required';

    setBatteries((prev) =>
      prev.map((b) =>
        b.id === hold.batteryId
          ? {
              ...b,
              maintenanceRestriction: nextRestriction,
              conditionStatus: input.decision === 'Accepted After Inspection' ? 'Healthy' : b.conditionStatus,
            }
          : b
      )
    );
    appendAudit('QUARANTINE_RELEASED', 'battery_holds', hold.id, 'Active Hold', `Released → ${input.decision}`, `Approved by ${currentUser?.name}`, input.inspectionReport);
    pushNotification('Quarantine Released', `${hold.batteryId} released from ${hold.id} with disposition: ${input.decision}.`, 'success', 'Quarantine', ['Administrator', 'Fleet Manager', 'Battery Inventory Officer'], hold.batteryId);
    return { ok: true, message: `Hold ${hold.id} released with disposition: ${input.decision}.` };
  };

  const addInspection: AppContextType['addInspection'] = (input) => {
    const id = `INS-2026-${String(211 + inspections.length).padStart(4, '0')}`;
    const rec: InspectionRecord = { ...input, id };
    setInspections((prev) => [rec, ...prev]);
    if (input.disposition === 'Remain Quarantined') {
      setBatteries((prev) => prev.map((b) => (b.id === input.batteryId ? { ...b, maintenanceRestriction: 'Quarantined' } : b)));
    } else if (input.disposition === 'Maintenance Required') {
      setBatteries((prev) => prev.map((b) => (b.id === input.batteryId ? { ...b, maintenanceRestriction: 'Maintenance Required' } : b)));
    } else if (input.disposition === 'Additional Inspection Required') {
      setBatteries((prev) => prev.map((b) => (b.id === input.batteryId ? { ...b, maintenanceRestriction: 'Inspection Required' } : b)));
    }
    appendAudit('INSPECTION_RECORDED', 'inspection_records', id, 'N/A', `${input.batteryId} → ${input.disposition}`);
    return { ok: true, message: `Inspection ${id} saved.`, id };
  };

  const registerHardware: AppContextType['registerHardware'] = (input) => {
    if (hardware.some((h) => h.id === input.id)) {
      return { ok: false, message: `Hardware ID "${input.id}" already exists.` };
    }
    setHardware((prev) => [{ ...input, lastCommunication: nowIso() }, ...prev]);
    appendAudit('HARDWARE_REGISTERED', 'hardware_devices', input.id, 'None', `${input.category} (${input.protocol})`);
    return { ok: true, message: `Hardware device ${input.id} registered.` };
  };

  const addCompatibility: AppContextType['addCompatibility'] = (input) => {
    const id = `CMP-${String(compatibilityProfiles.length + 1).padStart(3, '0')}`;
    setCompatibilityProfiles((prev) => [{ ...input, id, verificationDate: new Date().toISOString().slice(0, 10) }, ...prev]);
    appendAudit('COMPATIBILITY_ADDED', 'battery_compatibility', id, 'None', `${input.batteryModel} ↔ ${input.compatibleEquipment}`);
    return { ok: true, message: `Compatibility profile ${id} created.` };
  };

  const addUser: AppContextType['addUser'] = (input) => {
    if (users.some((u) => u.username.toLowerCase() === input.username.toLowerCase())) {
      return { ok: false, message: `Username "${input.username}" already exists.` };
    }
    const id = `USR-${String(users.length + 1).padStart(3, '0')}`;
    setUsers((prev) => [{ ...input, id, lastLogin: nowIso() }, ...prev]);
    appendAudit('USER_CREATED', 'users', id, 'None', `${input.username} (${input.role})`);
    return { ok: true, message: `User ${input.username} created.` };
  };

  const toggleUserStatus = (userId: string) => {
    setUsers((prev) =>
      prev.map((u) => (u.id === userId ? { ...u, status: u.status === 'Active' ? 'Inactive' : 'Active' } : u))
    );
    appendAudit('USER_STATUS_CHANGED', 'users', userId, 'Previous', 'Toggled Active/Inactive');
  };

  const markNotificationRead = (id: string) => {
    setNotifications((prev) => prev.map((n) => (n.id === id ? { ...n, read: true } : n)));
  };

  const markAllNotificationsRead = () => {
    setNotifications((prev) => prev.map((n) => ({ ...n, read: true })));
  };

  const updateSettings = (patch: Partial<OrganizationSettings>) => {
    setSettings((prev) => ({ ...prev, ...patch }));
    appendAudit('SETTINGS_UPDATED', 'settings', 'ORG-CFG', 'Previous', JSON.stringify(patch));
  };

  const resetDemoData = () => {
    localStorage.removeItem(STORAGE_KEY);
    setBatteries(INITIAL_BATTERIES);
    setCompatibilityProfiles(INITIAL_COMPATIBILITY);
    setCustodyMovements(INITIAL_CUSTODY_MOVEMENTS);
    setBays(INITIAL_BAYS);
    setSessions(INITIAL_SESSIONS);
    setResults(INITIAL_RESULTS);
    setHolds(INITIAL_HOLDS);
    setInspections(INITIAL_INSPECTIONS);
    setHardware(INITIAL_HARDWARE);
    setNotifications(INITIAL_NOTIFICATIONS);
    setUsers(INITIAL_USERS);
    setLoginHistory(INITIAL_LOGIN_HISTORY);
    setAuditEvents(INITIAL_AUDIT_EVENTS);
    setSettings(INITIAL_SETTINGS);
  };

  return (
    <AppContext.Provider
      value={{
        currentUser,
        login,
        logout,
        route,
        setRoute,
        selectedBatteryId,
        openBatteryProfile,
        globalSearch,
        setGlobalSearch,
        hasPermission,
        batteries,
        chemistryProfiles,
        compatibilityProfiles,
        custodyMovements,
        stations,
        bays,
        sessions,
        results,
        conditionSamples,
        holds,
        inspections,
        hardware,
        notifications,
        users,
        loginHistory,
        auditEvents,
        settings,
        evaluateReadiness,
        nextBatteryId,
        registerBattery,
        updateBattery,
        deactivateBattery,
        recordCustodyMovement,
        startChargeSession,
        submitChargeResult,
        createQuarantineHold,
        releaseQuarantineHold,
        addInspection,
        registerHardware,
        addCompatibility,
        addUser,
        toggleUserStatus,
        markNotificationRead,
        markAllNotificationsRead,
        updateSettings,
        resetDemoData,
      }}
    >
      {children}
    </AppContext.Provider>
  );
};

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) throw new Error('useApp must be used inside AppProvider');
  return ctx;
}
