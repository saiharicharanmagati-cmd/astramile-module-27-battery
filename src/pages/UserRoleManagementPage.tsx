import React, { useState } from 'react';
import { UserPlus, Shield } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { ROLE_PERMISSIONS } from '../data/seedData';
import {
  Card,
  FeedbackBanner,
  Modal,
  PageHeader,
  StatusBadge,
  btnPrimary,
  btnSecondary,
  formatDateTime,
  inputCls,
  labelCls,
} from '../components/ui/Primitives';
import type { UserRole } from '../types';

const ROLES = Object.keys(ROLE_PERMISSIONS) as UserRole[];

export const UserRoleManagementPage: React.FC = () => {
  const { users, loginHistory, addUser, toggleUserStatus, settings } = useApp();
  const [open, setOpen] = useState(false);
  const [feedback, setFeedback] = useState<{ ok: boolean; message: string } | null>(null);

  const [username, setUsername] = useState('');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [role, setRole] = useState<UserRole>('Battery Technician');
  const [site, setSite] = useState('ALL');
  const [mfaEnabled, setMfaEnabled] = useState(true);

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    const res = addUser({
      username: username.trim(),
      name: name.trim(),
      email: email.trim(),
      role,
      siteScope: [site],
      status: 'Active',
      mfaEnabled,
    });
    setFeedback(res);
    if (res.ok) {
      setOpen(false);
      setUsername('');
      setName('');
      setEmail('');
    }
  };

  return (
    <div className="space-y-5">
      <PageHeader
        title="User & Role Management"
        moduleTag="RBAC"
        subtitle="Manage enterprise user accounts, site-scoped access, MFA status, 8-role permission matrix, and login history."
        actions={
          <button onClick={() => setOpen(true)} className={btnPrimary}>
            <UserPlus className="h-4 w-4" /> Add User
          </button>
        }
      />

      <FeedbackBanner feedback={feedback} onDismiss={() => setFeedback(null)} />

      <Card title={`User Accounts (${users.length})`} bodyClassName="p-0">
        <div className="overflow-x-auto">
          <table className="min-w-[850px] w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User</th>
                <th className="px-3 py-3">Email</th>
                <th className="px-3 py-3">Assigned Role</th>
                <th className="px-3 py-3">Site Scope</th>
                <th className="px-3 py-3">MFA</th>
                <th className="px-3 py-3">Status</th>
                <th className="px-3 py-3">Last Login</th>
                <th className="px-4 py-3 text-right">Action</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {users.map((u) => (
                <tr key={u.id} className="hover:bg-slate-50">
                  <td className="px-4 py-3">
                    <p className="font-semibold text-slate-900">{u.name}</p>
                    <p className="font-mono text-[11px] text-slate-400">{u.username}</p>
                  </td>
                  <td className="px-3 py-3 text-slate-600">{u.email}</td>
                  <td className="px-3 py-3"><StatusBadge label={u.role} tone="navy" dot={false} /></td>
                  <td className="px-3 py-3 font-mono text-slate-600">{u.siteScope.join(', ')}</td>
                  <td className="px-3 py-3"><StatusBadge label={u.mfaEnabled ? 'Enabled' : 'Optional'} tone={u.mfaEnabled ? 'green' : 'grey'} /></td>
                  <td className="px-3 py-3"><StatusBadge label={u.status} /></td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(u.lastLogin)}</td>
                  <td className="px-4 py-3 text-right">
                    <button onClick={() => toggleUserStatus(u.id)} className="text-xs font-medium text-blue-600 hover:underline cursor-pointer">
                      {u.status === 'Active' ? 'Deactivate' : 'Activate'}
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-5">
        <Card title="Role-Based Permission Matrix (8 Roles)" subtitle="Enforced across UI and backend API scopes">
          <div className="space-y-2.5 text-xs">
            {ROLES.map((r) => (
              <div key={r} className="rounded-xl border border-slate-200 p-3 bg-slate-50/50">
                <div className="flex items-center gap-2 font-semibold text-slate-900">
                  <Shield className="h-3.5 w-3.5 text-blue-600" /> {r}
                </div>
                <p className="mt-1 text-slate-600 font-mono text-[11px]">{ROLE_PERMISSIONS[r].join(' · ')}</p>
              </div>
            ))}
          </div>
        </Card>

        <Card title="Recent Login History" bodyClassName="p-0">
          <table className="w-full text-left text-xs">
            <thead className="bg-slate-50 border-b border-slate-200 text-[11px] font-semibold uppercase text-slate-500">
              <tr>
                <th className="px-4 py-3">User / Role</th>
                <th className="px-3 py-3">IP</th>
                <th className="px-3 py-3">Time</th>
                <th className="px-4 py-3">Status</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {loginHistory.map((lh) => (
                <tr key={lh.id}>
                  <td className="px-4 py-3">
                    <span className="font-mono font-semibold text-slate-800">{lh.username}</span>
                    <span className="block text-[10px] text-slate-400">{lh.role}</span>
                  </td>
                  <td className="px-3 py-3 font-mono text-slate-600">{lh.ipAddress}</td>
                  <td className="px-3 py-3 text-slate-500 whitespace-nowrap">{formatDateTime(lh.timestamp)}</td>
                  <td className="px-4 py-3"><StatusBadge label={lh.status} /></td>
                </tr>
              ))}
            </tbody>
          </table>
        </Card>
      </div>

      <Modal open={open} title="Add User Account" onClose={() => setOpen(false)}>
        <form onSubmit={handleSave} className="space-y-3.5">
          <div className="grid grid-cols-2 gap-3">
            <div><label className={labelCls}>Full Name *</label><input required value={name} onChange={(e) => setName(e.target.value)} className={inputCls} /></div>
            <div><label className={labelCls}>Username *</label><input required value={username} onChange={(e) => setUsername(e.target.value)} className={inputCls} /></div>
          </div>
          <div><label className={labelCls}>Email *</label><input type="email" required value={email} onChange={(e) => setEmail(e.target.value)} className={inputCls} /></div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className={labelCls}>Role</label>
              <select value={role} onChange={(e) => setRole(e.target.value as UserRole)} className={inputCls}>
                {ROLES.map((r) => <option key={r} value={r}>{r}</option>)}
              </select>
            </div>
            <div>
              <label className={labelCls}>Site Scope</label>
              <select value={site} onChange={(e) => setSite(e.target.value)} className={inputCls}>
                <option value="ALL">ALL Sites</option>
                {settings.sites.map((s) => <option key={s.id} value={s.id}>{s.id}</option>)}
              </select>
            </div>
          </div>
          <label className="flex items-center gap-2 text-xs text-slate-700">
            <input type="checkbox" checked={mfaEnabled} onChange={(e) => setMfaEnabled(e.target.checked)} /> Require Multi-Factor Authentication
          </label>
          <div className="flex justify-end gap-2 pt-2">
            <button type="button" onClick={() => setOpen(false)} className={btnSecondary}>Cancel</button>
            <button type="submit" className={btnPrimary}>Create User</button>
          </div>
        </form>
      </Modal>
    </div>
  );
};
