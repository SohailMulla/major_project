'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Shield, Smartphone, ArrowRight, Lock, AlertTriangle, Clock } from 'lucide-react';
import { SecurityService } from '../../lib/security/securityService';
import { foneZoneStore } from '../../lib/supabase/store';

export default function AdminLoginPage() {
  const router = useRouter();
  const [email, setEmail] = useState('admin@fonezone.com');
  const [password, setPassword] = useState('admin123');
  const [error, setError] = useState('');
  const [lockoutSec, setLockoutSec] = useState<number>(0);

  // Check lockout on mount and on email change
  useEffect(() => {
    const lock = SecurityService.checkBruteForceLock(email);
    if (lock.isLocked) {
      setLockoutSec(lock.remainingSeconds);
    } else {
      setLockoutSec(0);
    }
  }, [email]);

  // Countdown timer for lockout
  useEffect(() => {
    if (lockoutSec <= 0) return;
    const timer = setInterval(() => {
      setLockoutSec((prev) => {
        if (prev <= 1) {
          clearInterval(timer);
          return 0;
        }
        return prev - 1;
      });
    }, 1000);
    return () => clearInterval(timer);
  }, [lockoutSec]);

  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password) {
      setError('Please enter admin email and password');
      return;
    }

    // Check brute force lock
    const lock = SecurityService.checkBruteForceLock(email);
    if (lock.isLocked) {
      setError(`Account temporarily locked due to 5+ failed attempts. Please retry in ${lock.remainingSeconds} seconds.`);
      setLockoutSec(lock.remainingSeconds);
      return;
    }

    const creds = foneZoneStore.getAdminCredentials();
    const isSuccess = email.toLowerCase() === creds.email.toLowerCase() && password === creds.password;

    if (!isSuccess) {
      const result = SecurityService.recordFailedLogin(email);
      if (result.isLockedNow) {
        setError('Security Lockout: 5 failed attempts reached! Account locked for 15 minutes. Admin alerted.');
        setLockoutSec(15 * 60);
      } else {
        const remaining = 5 - result.attempts;
        setError(`Invalid credentials. ${remaining > 0 ? `${remaining} attempts remaining before account lockout.` : 'Account will be locked.'}`);
      }
      return;
    }

    // Success: clear brute-force counters & save secure session
    SecurityService.clearFailedLogins(email);
    const sessionData = { role: 'MASTER_ADMIN', email };
    localStorage.setItem('fonezone_session', JSON.stringify(sessionData));
    SecurityService.saveSessionWithSecurity(sessionData);

    router.push('/admin/dashboard');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-md mx-auto w-full px-4 py-12 flex flex-col justify-center">
        <div className="bg-white dark:bg-slate-950 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-indigo-600 flex items-center justify-center text-white mx-auto shadow-lg shadow-indigo-600/30">
              <Shield className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Master Admin Portal Login</h1>
            <p className="text-xs text-slate-500">
              System Admin & Executive Management Credentials
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleAdminLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Admin Email Address
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Admin Security Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
            >
              Sign In to Admin Portal <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 text-center">
            Default Demo Admin: <strong className="text-slate-800 dark:text-slate-200">admin@fonezone.com</strong> / password: <strong className="text-slate-800 dark:text-slate-200">admin123</strong>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
