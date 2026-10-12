'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { Wrench, Smartphone, ArrowRight, Key } from 'lucide-react';
import { foneZoneStore } from '../../lib/supabase/store';

export default function TechnicianLoginPage() {
  const router = useRouter();
  const technicians = foneZoneStore.getTechnicians();

  const [email, setEmail] = useState('rajesh.tech@fonezone.com');
  const [password, setPassword] = useState('techpassword123');
  const [error, setError] = useState('');

  const handleTechLogin = (e: React.FormEvent) => {
    e.preventDefault();
    const tech = technicians.find((t) => t.email.toLowerCase() === email.toLowerCase());

    if (!tech) {
      setError('Technician account not found for this email address');
      return;
    }

    if (tech.account_status === 'DISABLED') {
      setError('Account disabled by Master Admin. Please contact store management.');
      return;
    }

    // Set technician session
    localStorage.setItem(
      'fonezone_session',
      JSON.stringify({ role: 'TECHNICIAN', email: tech.email, name: tech.full_name, id: tech.id })
    );

    router.push('/technician');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-md mx-auto w-full px-4 py-12 flex flex-col justify-center">
        <div className="bg-white dark:bg-slate-950 p-8 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-xl space-y-6">
          <div className="text-center space-y-2">
            <div className="w-12 h-12 rounded-2xl bg-amber-500 flex items-center justify-center text-white mx-auto shadow-lg shadow-amber-500/30">
              <Wrench className="w-7 h-7" />
            </div>
            <h1 className="text-2xl font-extrabold tracking-tight">Technician Portal Login</h1>
            <p className="text-xs text-slate-500">
              Repair Specialist Workbench & Assignment Access
            </p>
          </div>

          {error && (
            <div className="p-3 rounded-xl bg-rose-50 text-rose-700 text-xs font-semibold border border-rose-200">
              {error}
            </div>
          )}

          <form onSubmit={handleTechLogin} className="space-y-4">
            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Technician Email ID
              </label>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <div>
              <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                Password
              </label>
              <input
                type="password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-amber-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-sm shadow-md shadow-amber-500/30 transition-all flex items-center justify-center gap-2"
            >
              Sign In to Technician Workbench <ArrowRight className="w-4 h-4" />
            </button>
          </form>

          <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] text-slate-500 text-center">
            Demo Technician: <strong className="text-slate-800 dark:text-slate-200">rajesh.tech@fonezone.com</strong> / password: <strong className="text-slate-800 dark:text-slate-200">techpassword123</strong>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
