'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { usePathname, useRouter } from 'next/navigation';
import {
  Smartphone,
  LayoutDashboard,
  Ticket,
  Users,
  Wrench,
  TrendingUp,
  ShieldCheck,
  Moon,
  Sun,
  LogOut,
  Shield,
  Search,
  Key,
  X,
  CheckCircle2,
  Bell,
  ShieldAlert,
} from 'lucide-react';
import { foneZoneStore } from '../../lib/supabase/store';
import { useRealtimeRepairs } from '../../hooks/use-realtime-repair';

export function Navbar() {
  const pathname = usePathname();
  const router = useRouter();
  const [darkMode, setDarkMode] = useState(false);
  const { repairs } = useRealtimeRepairs();

  // Pending price revision requests count
  const pendingPriceRequests = repairs.filter((r) => r.price_change_requested === true);
  const [showNotifications, setShowNotifications] = useState(false);

  // Admin Credentials Modal state
  const [showAdminCredsModal, setShowAdminCredsModal] = useState(false);
  const [adminEmail, setAdminEmail] = useState('');
  const [adminPassword, setAdminPassword] = useState('');

  useEffect(() => {
    // Sync theme on mount
    const savedTheme = localStorage.getItem('fonezone_theme');
    if (savedTheme === 'dark' || (!savedTheme && window.matchMedia('(prefers-color-scheme: dark)').matches)) {
      setDarkMode(true);
      document.documentElement.classList.add('dark');
    } else {
      setDarkMode(false);
      document.documentElement.classList.remove('dark');
    }
  }, []);

  const toggleDarkMode = () => {
    const nextDark = !darkMode;
    setDarkMode(nextDark);
    if (nextDark) {
      document.documentElement.classList.add('dark');
      localStorage.setItem('fonezone_theme', 'dark');
    } else {
      document.documentElement.classList.remove('dark');
      localStorage.setItem('fonezone_theme', 'light');
    }
  };

  const isAdminPath = pathname.startsWith('/admin');
  const isTechPath = pathname.startsWith('/technician');

  const handleOpenCredsModal = () => {
    const creds = foneZoneStore.getAdminCredentials();
    setAdminEmail(creds.email);
    setAdminPassword(creds.password);
    setShowAdminCredsModal(true);
  };

  const handleSaveAdminCreds = (e: React.FormEvent) => {
    e.preventDefault();
    if (!adminEmail || !adminPassword) return;
    foneZoneStore.updateAdminCredentials(adminEmail, adminPassword);
    setShowAdminCredsModal(false);
    alert('Master Admin credentials saved successfully!');
  };

  const handleLogout = () => {
    foneZoneStore.logout();
    router.push('/');
  };

  return (
    <>
      <header className="sticky top-0 z-50 bg-white/95 dark:bg-slate-950/95 backdrop-blur border-b border-slate-200 dark:border-slate-800 shadow-xs transition-colors duration-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-16">
            {/* Logo */}
            <div
              onClick={() => {
                if (isAdminPath) {
                  router.push('/admin/dashboard');
                } else if (isTechPath) {
                  router.push('/technician');
                } else {
                  // Check if active session exists in localStorage
                  const sessionStr = typeof window !== 'undefined' ? localStorage.getItem('fonezone_session') : null;
                  if (sessionStr) {
                    try {
                      const sess = JSON.parse(sessionStr);
                      if (sess.role === 'MASTER_ADMIN') {
                        router.push('/admin/dashboard');
                        return;
                      }
                      if (sess.role === 'TECHNICIAN') {
                        router.push('/technician');
                        return;
                      }
                    } catch {
                      // ignore
                    }
                  }
                  router.push('/');
                }
              }}
              className="flex items-center gap-2.5 group cursor-pointer select-none"
            >
              <div className="w-10 h-10 rounded-xl bg-indigo-600 flex items-center justify-center text-white shadow-md shadow-indigo-600/30 group-hover:scale-105 transition-transform">
                <Smartphone className="w-6 h-6" />
              </div>
              <div className="flex flex-col">
                <span className="text-xl font-extrabold tracking-tight text-slate-900 dark:text-white flex items-center gap-1">
                  FONEZONE
                </span>
                <span className="text-[10px] font-semibold text-indigo-600 dark:text-indigo-400 hidden sm:inline-block">
                  {isAdminPath ? 'Admin Console' : isTechPath ? 'Technician Workbench' : 'Mobile Service Portal'}
                </span>
              </div>
            </div>

            {/* Admin Navigation */}
            {isAdminPath && (
              <nav className="hidden md:flex items-center gap-1 text-xs font-semibold">
                <Link
                  href="/admin/dashboard"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
                    pathname === '/admin/dashboard'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <LayoutDashboard className="w-4 h-4" />
                  Dashboard
                </Link>
                <Link
                  href="/admin/tickets"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
                    pathname.startsWith('/admin/tickets')
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Ticket className="w-4 h-4" />
                  Repair Tickets
                </Link>
                <Link
                  href="/admin/customers"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
                    pathname === '/admin/customers'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Users className="w-4 h-4" />
                  Customers
                </Link>
                <Link
                  href="/admin/technicians"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
                    pathname === '/admin/technicians'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <Wrench className="w-4 h-4" />
                  Technicians Management
                </Link>
                <Link
                  href="/admin/reports"
                  className={`flex items-center gap-1.5 px-3 py-2 rounded-lg transition-colors ${
                    pathname === '/admin/reports'
                      ? 'bg-indigo-50 dark:bg-indigo-950/60 text-indigo-600 dark:text-indigo-400 font-bold'
                      : 'text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-900'
                  }`}
                >
                  <TrendingUp className="w-4 h-4" />
                  Revenue Reports
                </Link>
              </nav>
            )}

            {/* Right actions */}
            <div className="flex items-center gap-3">
              {/* Working Dark Mode Toggle */}
              <button
                type="button"
                onClick={toggleDarkMode}
                className="p-2 text-slate-600 hover:text-slate-900 dark:text-slate-300 dark:hover:text-white rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-xs"
                title={darkMode ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
              >
                {darkMode ? <Sun className="w-4 h-4 text-amber-400" /> : <Moon className="w-4 h-4 text-slate-700" />}
              </button>

              {isAdminPath ? (
                <div className="flex items-center gap-2 relative">
                  {/* Realtime Notification Bell Icon for Price Revision Requests */}
                  <div className="relative">
                    <button
                      onClick={() => setShowNotifications(!showNotifications)}
                      className={`p-2 rounded-xl border transition-colors shadow-xs relative ${
                        pendingPriceRequests.length > 0
                          ? 'bg-amber-500 text-white border-amber-600 animate-bounce'
                          : 'text-slate-600 hover:text-slate-900 dark:text-slate-300 border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-800'
                      }`}
                      title={`${pendingPriceRequests.length} Pending Price Revision Request(s)`}
                    >
                      <Bell className="w-4 h-4" />
                      {pendingPriceRequests.length > 0 && (
                        <span className="absolute -top-1 -right-1 w-4 h-4 bg-rose-600 text-white font-extrabold text-[9px] rounded-full flex items-center justify-center animate-pulse">
                          {pendingPriceRequests.length}
                        </span>
                      )}
                    </button>

                    {/* Popover Dropdown */}
                    {showNotifications && (
                      <div className="absolute right-0 mt-2 w-80 bg-white dark:bg-slate-950 border border-slate-200 dark:border-slate-800 rounded-2xl shadow-xl z-50 p-3 space-y-2 text-xs">
                        <div className="flex items-center justify-between pb-2 border-b border-slate-100 dark:border-slate-800">
                          <span className="font-extrabold text-slate-900 dark:text-white flex items-center gap-1.5">
                            <ShieldAlert className="w-4 h-4 text-amber-500" /> Technician Requests ({pendingPriceRequests.length})
                          </span>
                          <button onClick={() => setShowNotifications(false)} className="text-slate-400 hover:text-slate-600">
                            <X className="w-4 h-4" />
                          </button>
                        </div>

                        {pendingPriceRequests.length === 0 ? (
                          <p className="text-slate-400 py-3 text-center">No pending price change requests</p>
                        ) : (
                          <div className="space-y-2 max-h-60 overflow-y-auto">
                            {pendingPriceRequests.map((req) => (
                              <Link
                                key={req.id}
                                href={`/admin/tickets/${req.repair_id}`}
                                onClick={() => setShowNotifications(false)}
                                className="block p-2.5 rounded-xl bg-amber-50/60 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800 hover:bg-amber-100 dark:hover:bg-amber-900 transition-colors"
                              >
                                <div className="flex items-center justify-between font-bold text-amber-900 dark:text-amber-200">
                                  <span>{req.repair_id}</span>
                                  <span className="text-[10px] text-amber-700 dark:text-amber-400">{req.technician?.full_name}</span>
                                </div>
                                <p className="text-[11px] text-slate-600 dark:text-slate-300 mt-1 line-clamp-1">
                                  "{req.price_change_request_reason}"
                                </p>
                              </Link>
                            ))}
                          </div>
                        )}
                      </div>
                    )}
                  </div>

                  {/* Key Button to Edit Admin Credentials matching media_1788871628303.png */}
                  <button
                    onClick={handleOpenCredsModal}
                    className="p-2 text-indigo-600 hover:bg-indigo-50 dark:text-indigo-400 dark:hover:bg-indigo-950 rounded-xl border border-indigo-200 dark:border-indigo-800 transition-colors shadow-xs"
                    title="Edit Admin Credentials"
                  >
                    <Key className="w-4 h-4" />
                  </button>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                    <Shield className="w-3 h-3" /> System Admin
                  </span>

                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : isTechPath ? (
                <div className="flex items-center gap-2">
                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-md text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                    <Wrench className="w-3 h-3" /> Technician
                  </span>
                  <button
                    onClick={handleLogout}
                    className="p-2 text-slate-500 hover:text-rose-600 dark:text-slate-400 dark:hover:text-rose-400 rounded-xl hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                    title="Logout"
                  >
                    <LogOut className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    href="/track"
                    className="text-xs font-bold px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 hover:bg-slate-100 dark:hover:bg-slate-900 text-slate-700 dark:text-slate-300 transition-colors flex items-center gap-1.5"
                  >
                    <Search className="w-3.5 h-3.5 text-indigo-600" /> Track Status
                  </Link>
                </div>
              )}
            </div>
          </div>
        </div>
      </header>

      {/* EDIT ADMIN CREDENTIALS MODAL matching screenshot media_1788871628303.png */}
      {showAdminCredsModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 w-full max-w-md rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <h3 className="text-base font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
                <Key className="w-5 h-5 text-indigo-600" /> Change Admin Login Credentials
              </h3>
              <button
                onClick={() => setShowAdminCredsModal(false)}
                className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSaveAdminCreds} className="space-y-4 text-xs">
              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Login Email / Username *
                </label>
                <input
                  type="email"
                  required
                  value={adminEmail}
                  onChange={(e) => setAdminEmail(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Admin Login Password *
                </label>
                <input
                  type="text"
                  required
                  value={adminPassword}
                  onChange={(e) => setAdminPassword(e.target.value)}
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-mono font-bold focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
              </div>

              <div className="pt-3 flex items-center justify-end gap-3">
                <button
                  type="button"
                  onClick={() => setShowAdminCredsModal(false)}
                  className="px-4 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-xs text-slate-600 hover:bg-slate-100"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  className="px-5 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-colors"
                >
                  Save Admin Credentials
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
