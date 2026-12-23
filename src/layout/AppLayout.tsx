import React, { useState } from 'react';
import {
  LayoutDashboard,
  BatteryCharging,
  PackagePlus,
  FileText,
  ArrowLeftRight,
  Zap,
  Server,
  History,
  ThermometerSun,
  ShieldAlert,
  Wrench,
  CheckSquare,
  Cpu,
  BarChart3,
  Bell,
  Users,
  Link2,
  ClipboardList,
  Settings,
  Search,
  Menu,
  X,
  LogOut,
  Battery,
  ChevronRight,
} from 'lucide-react';
import { useApp } from '../store/useAppStore';
import type { NavRoute } from '../types';
import { formatDateTime } from '../components/ui/Primitives';

interface NavItem {
  id: NavRoute;
  label: string;
  icon: React.FC<{ className?: string }>;
  group: string;
}

const NAV_ITEMS: NavItem[] = [
  { id: 'dashboard', label: 'Dashboard', icon: LayoutDashboard, group: 'Overview' },
  { id: 'inventory', label: 'Battery Inventory', icon: Battery, group: 'Inventory' },
  { id: 'registration', label: 'Battery Registration', icon: PackagePlus, group: 'Inventory' },
  { id: 'battery-details', label: 'Battery Details', icon: FileText, group: 'Inventory' },
  { id: 'custody', label: 'Battery Custody & Movement', icon: ArrowLeftRight, group: 'Inventory' },
  { id: 'charging-management', label: 'Charging Management', icon: Zap, group: 'Charging' },
  { id: 'charging-stations', label: 'Charging Stations', icon: Server, group: 'Charging' },
  { id: 'charging-sessions', label: 'Charging Sessions', icon: BatteryCharging, group: 'Charging' },
  { id: 'charging-history', label: 'Charging History', icon: History, group: 'Charging' },
  { id: 'condition-monitoring', label: 'Battery Condition Monitoring', icon: ThermometerSun, group: 'Safety & Health' },
  { id: 'quarantine', label: 'Battery Quarantine Management', icon: ShieldAlert, group: 'Safety & Health' },
  { id: 'maintenance', label: 'Maintenance & Inspection', icon: Wrench, group: 'Safety & Health' },
  { id: 'readiness', label: 'Inventory Readiness', icon: CheckSquare, group: 'Safety & Health' },
  { id: 'hardware', label: 'Hardware Integration', icon: Cpu, group: 'System' },
  { id: 'analytics', label: 'Analytics & Reports', icon: BarChart3, group: 'System' },
  { id: 'notifications', label: 'Notifications & Alerts', icon: Bell, group: 'System' },
  { id: 'users', label: 'User & Role Management', icon: Users, group: 'Administration' },
  { id: 'compatibility', label: 'Equipment Compatibility', icon: Link2, group: 'Administration' },
  { id: 'audit-logs', label: 'Audit Logs', icon: ClipboardList, group: 'Administration' },
  { id: 'settings', label: 'Settings', icon: Settings, group: 'Administration' },
];

export const AppLayout: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const {
    currentUser,
    logout,
    route,
    setRoute,
    globalSearch,
    setGlobalSearch,
    notifications,
    markNotificationRead,
    holds,
  } = useApp();

  const [mobileOpen, setMobileOpen] = useState(false);
  const [notifOpen, setNotifOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const unreadCount = notifications.filter((n) => !n.read).length;
  const activeHoldsCount = holds.filter((h) => h.holdStatus === 'Active').length;

  const groups = ['Overview', 'Inventory', 'Charging', 'Safety & Health', 'System', 'Administration'];

  const handleNav = (id: NavRoute) => {
    setRoute(id);
    setMobileOpen(false);
  };

  const SidebarContent = () => (
    <div className="flex h-full flex-col bg-[#0b1324] text-slate-300">
      {/* Brand Header */}
      <div className="flex h-16 shrink-0 items-center justify-between border-b border-slate-800/80 px-4">
        <div className="flex items-center gap-2.5 min-w-0">
          <div className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 shadow-lg shadow-blue-500/20">
            <BatteryCharging className="h-5 w-5" />
          </div>
          <div className="min-w-0">
            <div className="flex items-center gap-1.5">
              <span className="font-bold tracking-wider text-white text-sm">ASTRAMILE</span>
            </div>
            <p className="text-[11px] font-medium text-blue-300/90 truncate">Module 27 · Battery &amp; Charging</p>
          </div>
        </div>
        <button
          onClick={() => setMobileOpen(false)}
          className="lg:hidden rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-white"
        >
          <X className="h-5 w-5" />
        </button>
      </div>

      {/* Navigation */}
      <nav className="sidebar-scroll flex-1 overflow-y-auto px-3 py-4 space-y-5">
        {groups.map((grp) => (
          <div key={grp}>
            <p className="px-2.5 mb-1.5 text-[10px] font-semibold uppercase tracking-widest text-slate-500">
              {grp}
            </p>
            <div className="space-y-0.5">
              {NAV_ITEMS.filter((i) => i.group === grp).map((item) => {
                const Icon = item.icon;
                const active = route === item.id;
                return (
                  <button
                    key={item.id}
                    onClick={() => handleNav(item.id)}
                    className={`group flex w-full items-center justify-between gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-medium transition-colors cursor-pointer ${
                      active
                        ? 'bg-blue-600 text-white shadow-sm shadow-blue-900/50'
                        : 'text-slate-300 hover:bg-slate-800/80 hover:text-white'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 min-w-0">
                      <Icon className={`h-4 w-4 shrink-0 ${active ? 'text-white' : 'text-slate-400 group-hover:text-blue-300'}`} />
                      <span className="truncate">{item.label}</span>
                    </span>
                    {item.id === 'quarantine' && activeHoldsCount > 0 && (
                      <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-red-500/20 text-red-300'}`}>
                        {activeHoldsCount}
                      </span>
                    )}
                    {item.id === 'notifications' && unreadCount > 0 && (
                      <span className={`shrink-0 rounded-full px-1.5 py-0.5 text-[10px] font-bold ${active ? 'bg-white/20 text-white' : 'bg-blue-500/25 text-blue-200'}`}>
                        {unreadCount}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          </div>
        ))}
      </nav>

      {/* Bottom User Card */}
      <div className="shrink-0 border-t border-slate-800/80 p-3">
        <div className="flex items-center gap-2.5 rounded-xl bg-slate-900/80 px-3 py-2.5 border border-slate-800">
          <div className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-blue-600 text-xs font-bold text-white">
            {currentUser?.name.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'AM'}
          </div>
          <div className="min-w-0 flex-1">
            <p className="text-xs font-semibold text-white truncate">{currentUser?.name}</p>
            <p className="text-[11px] text-slate-400 truncate">{currentUser?.role}</p>
          </div>
          <button
            onClick={logout}
            title="Sign out"
            className="rounded-lg p-1.5 text-slate-400 hover:bg-slate-800 hover:text-red-300 transition-colors cursor-pointer"
          >
            <LogOut className="h-4 w-4" />
          </button>
        </div>
      </div>
    </div>
  );

  const currentNav = NAV_ITEMS.find((i) => i.id === route);

  return (
    <div className="flex h-screen overflow-hidden bg-[#f4f6fa]">
      {/* Desktop Sidebar */}
      <aside className="hidden lg:flex lg:w-64 lg:shrink-0 lg:flex-col border-r border-slate-800">
        <SidebarContent />
      </aside>

      {/* Mobile Drawer */}
      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-slate-950/60" onClick={() => setMobileOpen(false)} />
          <aside className="relative flex w-72 max-w-[85vw] flex-col">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main Column */}
      <div className="flex min-w-0 flex-1 flex-col overflow-hidden">
        {/* Top Bar */}
        <header className="flex h-16 shrink-0 items-center justify-between gap-4 border-b border-slate-200 bg-white px-4 sm:px-6">
          <div className="flex items-center gap-3 min-w-0">
            <button
              onClick={() => setMobileOpen(true)}
              className="lg:hidden rounded-lg p-2 text-slate-600 hover:bg-slate-100"
              aria-label="Open menu"
            >
              <Menu className="h-5 w-5" />
            </button>

            <div className="hidden sm:flex items-center gap-1.5 text-xs text-slate-500">
              <span className="font-semibold text-slate-700">Module 27</span>
              <ChevronRight className="h-3.5 w-3.5" />
              <span className="font-medium text-blue-600">{currentNav?.label}</span>
            </div>

            <div className="relative ml-2 w-48 sm:w-72 md:w-80">
              <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="text"
                value={globalSearch}
                onChange={(e) => setGlobalSearch(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === 'Enter' && globalSearch.trim()) setRoute('inventory');
                }}
                placeholder="Search Battery ID, SN, model, site..."
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pl-9 pr-3 text-sm text-slate-800 placeholder:text-slate-400 focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-500/20"
              />
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <span className="hidden xl:inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-2.5 py-1 text-[11px] font-semibold text-emerald-700 ring-1 ring-inset ring-emerald-200">
              <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
              Telemetry Live
            </span>

            {/* Notifications */}
            <div className="relative">
              <button
                onClick={() => {
                  setNotifOpen((v) => !v);
                  setProfileOpen(false);
                }}
                className="relative rounded-lg p-2 text-slate-600 hover:bg-slate-100 transition-colors cursor-pointer"
                aria-label="Notifications"
              >
                <Bell className="h-5 w-5" />
                {unreadCount > 0 && (
                  <span className="absolute right-1 top-1 flex h-4 w-4 items-center justify-center rounded-full bg-red-600 text-[10px] font-bold text-white">
                    {unreadCount}
                  </span>
                )}
              </button>

              {notifOpen && (
                <div className="absolute right-0 mt-2 w-80 sm:w-96 rounded-xl border border-slate-200 bg-white shadow-xl z-40">
                  <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
                    <span className="text-sm font-semibold text-slate-900">Alerts &amp; Notifications</span>
                    <button
                      onClick={() => {
                        setNotifOpen(false);
                        setRoute('notifications');
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      View all
                    </button>
                  </div>
                  <div className="max-h-72 overflow-y-auto divide-y divide-slate-100">
                    {notifications.slice(0, 5).map((n) => (
                      <div
                        key={n.id}
                        onClick={() => markNotificationRead(n.id)}
                        className={`px-4 py-3 cursor-pointer hover:bg-slate-50 ${!n.read ? 'bg-blue-50/40' : ''}`}
                      >
                        <div className="flex items-center justify-between gap-2">
                          <span className="text-xs font-semibold text-slate-900">{n.title}</span>
                          {!n.read && <span className="h-2 w-2 rounded-full bg-blue-600" />}
                        </div>
                        <p className="mt-0.5 text-xs text-slate-600 line-clamp-2">{n.message}</p>
                        <p className="mt-1 text-[10px] text-slate-400">{formatDateTime(n.timestamp)}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>

            {/* Profile Dropdown */}
            <div className="relative">
              <button
                onClick={() => {
                  setProfileOpen((v) => !v);
                  setNotifOpen(false);
                }}
                className="flex items-center gap-2 rounded-lg border border-slate-200 bg-white px-2.5 py-1.5 text-left hover:bg-slate-50 transition-colors cursor-pointer"
              >
                <div className="flex h-7 w-7 items-center justify-center rounded-full bg-slate-900 text-xs font-bold text-white">
                  {currentUser?.name.split(' ').map((n) => n[0]).join('').slice(0, 2) || 'AM'}
                </div>
                <div className="hidden md:block leading-tight">
                  <p className="text-xs font-semibold text-slate-900">{currentUser?.name}</p>
                  <p className="text-[10px] text-slate-500">{currentUser?.role}</p>
                </div>
              </button>

              {profileOpen && (
                <div className="absolute right-0 mt-2 w-56 rounded-xl border border-slate-200 bg-white shadow-xl z-40 py-1.5">
                  <div className="px-3.5 py-2 border-b border-slate-100">
                    <p className="text-xs font-semibold text-slate-900">{currentUser?.email}</p>
                    <p className="text-[11px] text-slate-500">Scope: {currentUser?.siteScope.join(', ')}</p>
                  </div>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setRoute('users');
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Users className="h-3.5 w-3.5" /> User &amp; Role Management
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      setRoute('settings');
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-slate-700 hover:bg-slate-50"
                  >
                    <Settings className="h-3.5 w-3.5" /> System Settings
                  </button>
                  <button
                    onClick={() => {
                      setProfileOpen(false);
                      logout();
                    }}
                    className="flex w-full items-center gap-2 px-3.5 py-2 text-xs text-red-600 hover:bg-red-50 border-t border-slate-100 mt-1 pt-2"
                  >
                    <LogOut className="h-3.5 w-3.5" /> Sign Out
                  </button>
                </div>
              )}
            </div>
          </div>
        </header>

        {/* Content Area */}
        <main className="flex-1 overflow-y-auto p-4 sm:p-6">
          <div className="mx-auto max-w-[1440px]">{children}</div>
        </main>
      </div>
    </div>
  );
};
