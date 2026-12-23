export type NavRoute =
  | 'dashboard'
  | 'inventory'
  | 'registration'
  | 'battery-details'
  | 'custody'
  | 'charging-management'
  | 'charging-stations'
  | 'charging-sessions'
  | 'charging-history'
  | 'condition-monitoring'
  | 'quarantine'
  | 'maintenance'
  | 'readiness'
  | 'hardware'
  | 'analytics'
  | 'notifications'
  | 'users'
  | 'compatibility'
  | 'audit-logs'
  | 'settings';

export type UserRole =
  | 'Administrator'
  | 'Battery Inventory Officer'
  | 'Battery Technician'
  | 'Charging Station Operator'
  | 'Hardware Engineer'
  | 'Maintenance Authority'
  | 'Fleet Manager'
  | 'Auditor';

export type BatteryChemistry = 'LiPo' | 'Li-Ion' | 'LiHV' | 'LiFePO4' | 'Solid-State';

export type LocationCategory =
  | 'Battery Storage'
  | 'Installed in Drone'
  | 'Charging Station'
  | 'Maintenance Facility'
  | 'Inspection Area'
  | 'Quarantine Location';

export type IdentityStatus = 'Verified' | 'Pending Verification' | 'Flagged';
export type CustodyStatus = 'In Storage' | 'Installed in Drone' | 'In Charging' | 'In Maintenance' | 'In Inspection' | 'Decommissioned';
export type ChargingStatus = 'Idle' | 'Charging' | 'Completed' | 'Failed' | 'Interrupted' | 'Unknown';
export type ConditionStatus = 'Healthy' | 'Warning' | 'Abnormal' | 'Stale' | 'Unknown';
export type MaintenanceRestriction = 'None' | 'Inspection Required' | 'Maintenance Required' | 'Quarantined' | 'Retired';
export type ReadinessCategory =
  | 'Readiness Criteria Satisfied'
  | 'Charging Record Open'
  | 'Quarantined'
  | 'Inspection Required'
  | 'Not Available in Storage'
  | 'Verification Required';

export type BayStatus = 'Available' | 'Occupied' | 'Charging' | 'Completed' | 'Unavailable' | 'Fault Detected';
export type ChargingOutcome = 'Completed' | 'Failed' | 'Interrupted' | 'Unknown' | 'Inconsistent';

export type QuarantineReason =
  | 'Failed Charging Result'
  | 'Inconsistent Measurements'
  | 'Physical Damage'
  | 'Abnormal Battery Condition'
  | 'Compatibility Uncertainty'
  | 'Unresolved Maintenance Issue'
  | 'Conflicting Hardware Records';

export type MaintenanceDisposition =
  | 'Accepted After Inspection'
  | 'Additional Inspection Required'
  | 'Maintenance Required'
  | 'Remain Quarantined'
  | 'Retire or Dispose';

export interface BatteryPack {
  id: string; // e.g., BAT-2026-0001
  serialNumber: string;
  manufacturer: string;
  model: string;
  modelNumber: string;
  chemistry: BatteryChemistry;
  chemistryProfileId: string;
  cellConfiguration: string; // e.g. 6S1P, 12S2P
  cellCount: number;
  ratedVoltage: number;
  maxRatedVoltage: number;
  nominalCapacityMah: number;
  ownerOrganization: string;
  department: string;
  compatibleEquipmentRef: string;
  compatibleChargerRef: string;
  compatibleBmsRef: string;
  siteId: string;
  currentLocation: LocationCategory;
  currentCustodian: string;
  equipmentId?: string; // Drone ID if installed
  registrationDate: string;
  registeredBy: string;
  registrationStatus: 'Active' | 'Pending' | 'Retired' | 'Deactivated';
  remarks: string;
  datasheetName?: string;
  photoUrl?: string;

  // Separate status axes (Section 6.3 & 27.3)
  identityStatus: IdentityStatus;
  custodyStatus: CustodyStatus;
  chargingStatus: ChargingStatus;
  conditionStatus: ConditionStatus;
  maintenanceRestriction: MaintenanceRestriction;

  // Latest reported electrical telemetry (null if unavailable / unverified)
  voltage: number | null;
  current: number | null;
  temperature: number | null;
  cellVoltages?: number[];
  soc: number | null;
  soh: number | null;
  cycleCount: number;
  faultCode: string | null;
  measurementTimestamp: string | null;
  serverReceiptTimestamp: string | null;
  dataSource: string | null;
  dataSourceId: string | null;
  lastVerifiedCharge: string | null;
}

export interface ChemistryProfile {
  id: string;
  name: BatteryChemistry;
  nominalCellV: number;
  maxCellV: number;
  minCellV: number;
  maxChargeTempC: number;
  maxDischargeTempC: number;
  cycleMethod: string;
  policySource: string;
  approvedBy: string;
}

export interface CompatibilityProfile {
  id: string;
  batteryModel: string;
  chemistry: BatteryChemistry;
  voltage: number;
  capacityMah: number;
  compatibleCharger: string;
  compatibleEquipment: string;
  compatibleBms: string;
  manufacturerRef: string;
  approvalStatus: 'Approved' | 'Pending' | 'Rejected';
  verifiedBy: string;
  verificationDate: string;
}

export interface CustodyMovement {
  id: string;
  batteryId: string;
  previousCustodian: string;
  newCustodian: string;
  previousLocation: LocationCategory;
  destinationLocation: LocationCategory;
  equipmentId?: string;
  reason: string;
  authorizedBy: string;
  timestamp: string;
  remarks: string;
  supportingDoc?: string;
}

export interface ChargingStation {
  id: string;
  name: string;
  siteId: string;
  location: string;
  bayCount: number;
  connectedChargers: number;
  communicationStatus: 'Online' | 'Degraded' | 'Offline';
  availability: 'Available' | 'Busy' | 'Unavailable';
  operationalStatus: 'Operational' | 'Maintenance' | 'Fault';
}

export interface ChargingBay {
  id: string;
  stationId: string;
  chargerId: string;
  batteryId: string | null;
  occupancy: 'Empty' | 'Occupied';
  status: BayStatus;
  sessionId: string | null;
  startTime: string | null;
  lastCommunicationTime: string;
}

export interface ChargeSession {
  id: string;
  batteryId: string;
  chargerId: string;
  stationId: string;
  bayId: string;
  cycleId: string;
  startTime: string;
  endTime: string | null;
  chargerIdentity: string;
  hardwareObservation: string;
  status: 'Active' | 'Completed' | 'Failed' | 'Interrupted' | 'Unknown' | 'Inconsistent';
  reportedVoltage: number | null;
  reportedCurrent: number | null;
  reportedTemperature: number | null;
  reportedSoc: number | null;
  lastUpdatedTime: string;
}

export interface ChargeResult {
  id: string;
  sessionId: string;
  batteryId: string;
  chargerId: string;
  bayId: string;
  startTime: string;
  endTime: string;
  durationMin: number;
  measuredState: string;
  finalVoltage: number | null;
  finalCurrent: number | null;
  temperature: number | null;
  reportedSoc: number | null;
  reportedSoh: number | null;
  outcome: ChargingOutcome;
  cycleId: string;
  chargerIdentity: string;
  serverReceiptTime: string;
  evidenceRef: string;
  hardwareLogRef: string;
  verificationStatus: 'Verified' | 'Duplicate Receipt' | 'Unverified' | 'Inconsistent';
  receiptId: string;
  isDuplicate?: boolean;
  cycleIncremented: boolean;
}

export interface ConditionSample {
  id: string;
  batteryId: string;
  voltage: number | null;
  current: number | null;
  temperature: number | null;
  soc: number | null;
  soh: number | null;
  cycleCount: number;
  faultCode: string | null;
  sourceHardware: string;
  hardwareId: string;
  measurementTimestamp: string;
  serverReceiptTimestamp: string;
  verificationStatus: 'Verified' | 'Stale' | 'Abnormal' | 'Missing';
}

export interface QuarantineHold {
  id: string;
  batteryId: string;
  faultCategory: QuarantineReason;
  faultDescription: string;
  evidenceRef: string;
  recordedBy: string;
  recordedTimestamp: string;
  restrictionType: 'Hard Hold - No Issue/Charge' | 'Restricted - Inspection Only' | 'Soft Hold - Review';
  holdStatus: 'Active' | 'Released';
  disposition: MaintenanceDisposition;
  assignedTechnician?: string;
  technicianRemarks: string;
  releaseRequest?: {
    inspectionReport: string;
    decision: MaintenanceDisposition;
    approver: string;
    approvalTimestamp: string;
    remarks: string;
  };
}

export interface InspectionRecord {
  id: string;
  batteryId: string;
  technician: string;
  inspectionDate: string;
  physicalCondition: 'Pass' | 'Minor Wear' | 'Damaged' | 'Swelling Detected';
  electricalCheck: 'Pass' | 'Marginal' | 'Fail';
  identifiedFaults: string;
  correctiveActions: string;
  disposition: MaintenanceDisposition;
  status: 'Pending' | 'In Progress' | 'Completed';
  reportRef?: string;
  photoRef?: string;
  remarks: string;
}

export interface HardwareDevice {
  id: string;
  name: string;
  category: 'BMS' | 'Voltage Sensor' | 'Current Sensor' | 'Temperature Sensor' | 'Monitoring Device' | 'ID Reader' | 'Smart Charger' | 'Station Controller' | 'Bay Sensor' | 'Industrial Gateway';
  manufacturer: string;
  modelNumber: string;
  serialNumber: string;
  protocol: 'USB' | 'UART / Serial' | 'RS485' | 'CAN' | 'Ethernet' | 'Wi-Fi' | 'MQTT' | 'REST API';
  connectionStatus: 'Connected' | 'Degraded' | 'Disconnected' | 'Fault';
  lastCommunication: string;
  firmwareVersion?: string;
  supportedMeasurements: string[];
  faultInfo: string | null;
  associatedStationId?: string;
  associatedBayId?: string;
  associatedBatteryId?: string;
  authenticated: boolean;
}

export interface AppNotification {
  id: string;
  title: string;
  message: string;
  severity: 'info' | 'success' | 'warning' | 'error';
  category: string;
  timestamp: string;
  read: boolean;
  targetRoles: UserRole[];
  relatedId?: string;
}

export interface UserAccount {
  id: string;
  username: string;
  name: string;
  email: string;
  role: UserRole;
  siteScope: string[]; // ['ALL'] or ['SITE-A']
  status: 'Active' | 'Inactive' | 'Locked';
  mfaEnabled: boolean;
  lastLogin: string;
}

export interface LoginHistoryEntry {
  id: string;
  userId: string;
  username: string;
  role: UserRole;
  timestamp: string;
  ipAddress: string;
  status: 'Success' | 'Failed' | 'MFA Verified';
}

export interface AuditEvent {
  id: string;
  userId: string;
  userName: string;
  userRole: UserRole;
  action: string;
  entityType: string;
  recordId: string;
  previousValue: string;
  updatedValue: string;
  timestamp: string;
  ipAddress: string;
  authorizationInfo: string;
  approvalInfo?: string;
}

export interface OrganizationSettings {
  organizationName: string;
  sites: { id: string; name: string; location: string; status: 'Active' | 'Inactive' }[];
  measurementUnits: { voltage: 'V'; current: 'A'; temperature: '°C' | '°F'; capacity: 'mAh' | 'Ah' };
  staleThresholdMinutes: number;
  retentionDays: number;
  emailNotifications: boolean;
  apiBaseUrl: string;
  mqttBroker: string;
}
