'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { useRealtimeRepairs } from '../../hooks/use-realtime-repair';
import { Search, Smartphone, ArrowRight, ShieldCheck, Lock, AlertCircle } from 'lucide-react';

export default function TrackSearchPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const { repairs } = useRealtimeRepairs(searchQuery);

  // Filter only if user typed a search query (minimum 3 characters)
  const isQueryEntered = searchQuery.trim().length >= 3;
  const filteredResults = isQueryEntered ? repairs : [];

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-4xl mx-auto w-full px-4 py-8">
        <div className="text-center mb-8">
          <h1 className="text-3xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-2">
            <Smartphone className="w-8 h-8" /> FONEZONE Live Customer Tracker
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
            Track your device repair progress securely using your unique Ticket Number or Mobile Number.
          </p>
        </div>

        {/* Search Input Box */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 mb-8">
          <div className="flex flex-col sm:flex-row gap-3">
            <input
              type="text"
              placeholder="Enter Ticket Number (e.g. FZ-2026-2267) or Registered Mobile Number..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
            <button className="py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors">
              Track Status
            </button>
          </div>
        </div>

        {/* Secure Privacy Banner or Specific Results */}
        {!isQueryEntered ? (
          <div className="bg-white dark:bg-slate-950 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
            <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
              <Lock className="w-6 h-6" />
            </div>
            <h3 className="text-base font-bold text-slate-900 dark:text-white">Customer Data Privacy Protected</h3>
            <p className="text-xs text-slate-500 max-w-md mx-auto">
              To protect customer privacy, repair details are not displayed publicly. Please enter your specific Ticket Number (e.g. <strong className="text-indigo-600">FZ-2026-2267</strong>) or registered mobile number above to view your repair timeline.
            </p>
          </div>
        ) : (
          <div className="space-y-4">
            {filteredResults.length === 0 ? (
              <div className="text-center py-12 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
                <p className="text-slate-700 dark:text-slate-300 font-bold">
                  No repair ticket found matching "{searchQuery}"
                </p>
                <p className="text-xs text-slate-400 mt-1">
                  Please verify your ticket number format (e.g. FZ-2026-2267) or contact support.
                </p>
              </div>
            ) : (
              filteredResults.map((repair) => (
                <div
                  key={repair.id}
                  className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4"
                >
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-base">
                        {repair.repair_id}
                      </span>
                      <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                        {repair.current_status.replace(/_/g, ' ')}
                      </span>
                    </div>
                    <div className="text-sm font-semibold text-slate-800 dark:text-slate-200">
                      {repair.device?.brand} {repair.device?.model}
                    </div>
                  </div>

                  <button
                    onClick={() => router.push(`/track/${repair.repair_id}`)}
                    className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors"
                  >
                    View Live Tracker <ArrowRight className="w-3.5 h-3.5" />
                  </button>
                </div>
              ))
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
