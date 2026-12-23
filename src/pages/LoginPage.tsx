import React, { useState } from 'react';
import { BatteryCharging, ShieldCheck, Lock, KeyRound, ArrowLeft, CheckCircle2 } from 'lucide-react';
import { useApp } from '../store/useAppStore';
import { btnPrimary, inputCls, labelCls } from '../components/ui/Primitives';

export const LoginPage: React.FC = () => {
  const { login, users } = useApp();
  const [mode, setMode] = useState<'login' | 'forgot' | 'reset'>('login');
  const [identifier, setIdentifier] = useState('admin');
  const [password, setPassword] = useState('astramile2026');
  const [mfaCode, setMfaCode] = useState('');
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    const res = login(identifier, password, mfaCode);
    if (!res.ok) setError(res.message);
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row bg-[#0a1120]">
      {/* Left Brand / Aerospace Hero Panel */}
      <div className="relative flex flex-col justify-between p-8 sm:p-12 lg:w-1/2 bg-gradient-to-br from-[#0b1324] via-[#0f1f3d] to-[#0b1324] text-white border-b lg:border-b-0 lg:border-r border-slate-800">
        <div className="flex items-center gap-3">
          <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-gradient-to-br from-blue-500 to-cyan-400 text-slate-950 shadow-lg shadow-blue-500/25">
            <BatteryCharging className="h-6 w-6" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-wider">ASTRAMILE</h1>
            <p className="text-xs text-blue-300 font-medium">Module 27 · Lifecycle Management System</p>
          </div>
        </div>

        <div className="my-12 max-w-lg">
          <span className="inline-flex items-center gap-2 rounded-full bg-blue-500/15 px-3 py-1 text-xs font-semibold text-blue-300 ring-1 ring-inset ring-blue-400/30">
            <ShieldCheck className="h-3.5 w-3.5" /> Enterprise Battery &amp; Charging Ops
          </span>
          <h2 className="mt-5 text-3xl sm:text-4xl font-bold tracking-tight leading-tight">
            Battery Inventory, Charging &amp; Lifecycle Assurance
          </h2>
          <p className="mt-4 text-sm text-slate-300 leading-relaxed">
            End-to-end traceability from pack registration (27.01) through custody transfer (27.02),
            charging station control (27.03), verified receipts (27.04), quarantine holds (27.05),
            and inventory readiness evaluation (27.06).
          </p>

          <div className="mt-8 grid grid-cols-2 gap-4 text-xs">
            {[
              ['24 Tables', 'PostgreSQL relational schema'],
              ['8 Roles', 'RBAC with site-scoped access'],
              ['20 Guard Rules', 'Real-time validation & dedup'],
              ['Audit Trail', 'Immutable history logging'],
            ].map(([title, desc]) => (
              <div key={title} className="rounded-xl border border-slate-700/80 bg-slate-900/50 p-3.5">
                <p className="font-semibold text-white">{title}</p>
                <p className="text-slate-400 mt-0.5">{desc}</p>
              </div>
            ))}
          </div>
        </div>

        <p className="text-xs text-slate-500">
          Hardware safety limits remain independent of software. Approved OEM policies govern charging &amp; thermal thresholds.
        </p>
      </div>

      {/* Right Auth Form Panel */}
      <div className="flex flex-1 items-center justify-center p-6 sm:p-12 bg-[#f4f6fa]">
        <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-7 sm:p-8 shadow-sm">
          {mode === 'login' && (
            <>
              <div className="mb-6">
                <h3 className="text-xl font-bold text-slate-900">Sign in to Module 27</h3>
                <p className="mt-1 text-sm text-slate-500">Authenticate with your ASTRAMILE username or email.</p>
              </div>

              {error && (
                <div className="mb-4 rounded-lg border border-red-200 bg-red-50 px-3.5 py-2.5 text-xs font-medium text-red-700">
                  {error}
                </div>
              )}

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className={labelCls}>Username or Email</label>
                  <input
                    className={inputCls}
                    value={identifier}
                    onChange={(e) => setIdentifier(e.target.value)}
                    placeholder="admin or user@astramile.aero"
                    required
                  />
                </div>
                <div>
                  <div className="flex items-center justify-between mb-1.5">
                    <label className="text-xs font-semibold text-slate-700">Password</label>
                    <button
                      type="button"
                      onClick={() => {
                        setMode('forgot');
                        setNotice('');
                      }}
                      className="text-xs font-medium text-blue-600 hover:text-blue-700"
                    >
                      Forgot password?
                    </button>
                  </div>
                  <input
                    type="password"
                    className={inputCls}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Enter password"
                    required
                  />
                </div>
                <div>
                  <label className={labelCls}>Multi-Factor Code (Optional 6-digit TOTP)</label>
                  <input
                    className={inputCls}
                    value={mfaCode}
                    onChange={(e) => setMfaCode(e.target.value)}
                    placeholder="123456"
                    maxLength={6}
                  />
                </div>

                <button type="submit" className={`${btnPrimary} w-full py-2.5`}>
                  <Lock className="h-4 w-4" /> Sign In Securely
                </button>
              </form>

              {/* Quick Demo Role Selector */}
              <div className="mt-6 border-t border-slate-100 pt-5">
                <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 mb-2.5">
                  Quick Role Login (Demo)
                </p>
                <div className="grid grid-cols-2 gap-1.5">
                  {users.map((u) => (
                    <button
                      key={u.id}
                      type="button"
                      onClick={() => {
                        setIdentifier(u.username);
                        setPassword('astramile2026');
                        login(u.username, 'astramile2026');
                      }}
                      className="rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-left text-[11px] hover:border-blue-300 hover:bg-blue-50 transition-colors cursor-pointer"
                    >
                      <span className="block font-semibold text-slate-800 truncate">{u.role}</span>
                      <span className="block text-slate-500 truncate">{u.username}</span>
                    </button>
                  ))}
                </div>
              </div>
            </>
          )}

          {mode === 'forgot' && (
            <div>
              <button onClick={() => setMode('login')} className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to login
              </button>
              <h3 className="text-xl font-bold text-slate-900">Forgot Password</h3>
              <p className="mt-1 text-sm text-slate-500">Enter your registered email to receive a password reset link.</p>
              {notice && (
                <div className="mt-4 flex items-center gap-2 rounded-lg border border-emerald-200 bg-emerald-50 p-3 text-xs text-emerald-700">
                  <CheckCircle2 className="h-4 w-4 shrink-0" /> {notice}
                </div>
              )}
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setNotice('Reset link simulated. Proceed to Reset Password below.');
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className={labelCls}>Registered Email</label>
                  <input type="email" required className={inputCls} placeholder="user@astramile.aero" />
                </div>
                <button type="submit" className={`${btnPrimary} w-full`}>Send Reset Token</button>
                <button type="button" onClick={() => setMode('reset')} className="w-full text-center text-xs font-medium text-blue-600 hover:underline">
                  Already have a reset token? Reset password
                </button>
              </form>
            </div>
          )}

          {mode === 'reset' && (
            <div>
              <button onClick={() => setMode('login')} className="mb-4 inline-flex items-center gap-1 text-xs font-medium text-slate-600 hover:text-slate-900">
                <ArrowLeft className="h-3.5 w-3.5" /> Back to login
              </button>
              <h3 className="text-xl font-bold text-slate-900">Reset Password</h3>
              <p className="mt-1 text-sm text-slate-500">Set a new compliant enterprise password.</p>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  setMode('login');
                  setError('');
                }}
                className="mt-5 space-y-4"
              >
                <div>
                  <label className={labelCls}>Reset Token</label>
                  <input required className={inputCls} placeholder="AM-RST-88241" />
                </div>
                <div>
                  <label className={labelCls}>New Password</label>
                  <input type="password" required minLength={8} className={inputCls} placeholder="Minimum 8 characters" />
                </div>
                <button type="submit" className={`${btnPrimary} w-full`}>
                  <KeyRound className="h-4 w-4" /> Update Password
                </button>
              </form>
            </div>
          )}
        </div>
      </div>
    </div>
  );
};
