'use client';

import React from 'react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { foneZoneStore } from '../../../lib/supabase/store';
import { formatDate } from '../../../lib/utils/format-date';
import { Users, Phone, Mail, MapPin, Ticket } from 'lucide-react';

export default function AdminCustomersPage() {
  const customers = foneZoneStore.getCustomers();
  const repairs = foneZoneStore.getRepairs();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div>
          <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
            <Users className="w-6 h-6 text-indigo-600" /> Customer Management Registry
          </h1>
          <p className="text-xs text-slate-500 font-medium">
            Directory of registered clients, device history, and contact details
          </p>
        </div>

        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Customer Name</th>
                  <th className="py-3.5 px-4">Mobile Number</th>
                  <th className="py-3.5 px-4">Email Address</th>
                  <th className="py-3.5 px-4">Location / Address</th>
                  <th className="py-3.5 px-4">Total Repairs</th>
                  <th className="py-3.5 px-4">Registered Date</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {customers.map((c) => {
                  const custRepairs = repairs.filter((r) => r.customer_id === c.id || r.customer?.full_name === c.full_name);

                  return (
                    <tr key={c.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white uppercase">
                        {c.full_name}
                      </td>
                      <td className="py-3 px-4 flex items-center gap-1 text-slate-600 dark:text-slate-400 font-mono">
                        <Phone className="w-3 h-3 text-slate-400" /> {c.mobile_number}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {c.email || 'N/A'}
                      </td>
                      <td className="py-3 px-4 text-slate-500 max-w-[200px] truncate" title={c.address}>
                        {c.address || 'Mumbai, Maharashtra'}
                      </td>
                      <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full bg-indigo-50 dark:bg-indigo-950 border border-indigo-200">
                          <Ticket className="w-3 h-3" /> {custRepairs.length || 1} Jobs
                        </span>
                      </td>
                      <td className="py-3 px-4 text-slate-400 font-mono" suppressHydrationWarning>
                        {formatDate(c.created_at)}
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
