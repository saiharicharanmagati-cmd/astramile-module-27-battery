import React from 'react';
import { AppProvider, useApp } from './store/useAppStore';
import { AppLayout } from './layout/AppLayout';
import { LoginPage } from './pages/LoginPage';
import { DashboardPage } from './pages/DashboardPage';
import { BatteryInventoryPage } from './pages/BatteryInventoryPage';
import { BatteryRegistrationPage } from './pages/BatteryRegistrationPage';
import { BatteryDetailPage } from './pages/BatteryDetailPage';
import { CustodyMovementPage } from './pages/CustodyMovementPage';
import { ChargingManagementPage } from './pages/ChargingManagementPage';
import { ChargingStationsPage } from './pages/ChargingStationsPage';
import { ChargingHistoryPage } from './pages/ChargingHistoryPage';
import { ConditionMonitoringPage } from './pages/ConditionMonitoringPage';
import { QuarantinePage } from './pages/QuarantinePage';
import { MaintenancePage } from './pages/MaintenancePage';
import { InventoryReadinessPage } from './pages/InventoryReadinessPage';
import { HardwareIntegrationPage } from './pages/HardwareIntegrationPage';
import { CompatibilityPage } from './pages/CompatibilityPage';
import { AnalyticsReportsPage } from './pages/AnalyticsReportsPage';
import { NotificationsPage } from './pages/NotificationsPage';
import { UserRoleManagementPage } from './pages/UserRoleManagementPage';
import { AuditLogsPage } from './pages/AuditLogsPage';
import { SettingsPage } from './pages/SettingsPage';

const AppRouter: React.FC = () => {
  const { currentUser, route } = useApp();

  if (!currentUser) {
    return <LoginPage />;
  }

  const renderPage = () => {
    switch (route) {
      case 'dashboard':
        return <DashboardPage />;
      case 'inventory':
        return <BatteryInventoryPage />;
      case 'registration':
        return <BatteryRegistrationPage />;
      case 'battery-details':
        return <BatteryDetailPage />;
      case 'custody':
        return <CustodyMovementPage />;
      case 'charging-management':
        return <ChargingManagementPage mode="management" />;
      case 'charging-stations':
        return <ChargingStationsPage />;
      case 'charging-sessions':
        return <ChargingManagementPage mode="sessions" />;
      case 'charging-history':
        return <ChargingHistoryPage />;
      case 'condition-monitoring':
        return <ConditionMonitoringPage />;
      case 'quarantine':
        return <QuarantinePage />;
      case 'maintenance':
        return <MaintenancePage />;
      case 'readiness':
        return <InventoryReadinessPage />;
      case 'hardware':
        return <HardwareIntegrationPage />;
      case 'analytics':
        return <AnalyticsReportsPage />;
      case 'notifications':
        return <NotificationsPage />;
      case 'users':
        return <UserRoleManagementPage />;
      case 'compatibility':
        return <CompatibilityPage />;
      case 'audit-logs':
        return <AuditLogsPage />;
      case 'settings':
        return <SettingsPage />;
      default:
        return <DashboardPage />;
    }
  };

  return <AppLayout>{renderPage()}</AppLayout>;
};

export function App() {
  return (
    <AppProvider>
      <AppRouter />
    </AppProvider>
  );
}

export default App;
