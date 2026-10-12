'use client';

import React, { useState } from 'react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { foneZoneStore } from '../../../lib/supabase/store';
import { BlockchainService } from '../../../lib/blockchain/blockchainService';
import { formatDateTime } from '../../../lib/utils/format-date';
import { ShieldCheck, CheckCircle2, AlertTriangle, RefreshCw, Lock } from 'lucide-react';

export default function BlockchainVerificationPage() {
  const records = foneZoneStore.getBlockchainRecords();

  const [verifiedMap, setVerifiedMap] = useState<Record<string, { status: boolean; message: string; hash: string }>>({});

  const handleVerify = (id: string, repairId: string, eventType: string, timestamp: string) => {
    const repair = foneZoneStore.getRepairById(repairId);

    const payload = repair
      ? {
          customer: repair.customer?.full_name,
          device: `${repair.device?.brand} ${repair.device?.model}`,
          issue: repair.problem_description,
        }
      : { status: 'RECORDED' };

    const record = records.find((r) => r.id === id);
    if (!record) return;

    const res = BlockchainService.verifyEvent(record, payload);
    setVerifiedMap((prev) => ({
      ...prev,
      [id]: {
        status: res.isVerified,
        message: res.message,
        hash: res.computedHash,
      },
    }));
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <ShieldCheck className="w-6 h-6 text-emerald-500" /> Blockchain Verification Ledger
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Tamper-evident SHA-256 cryptographic proof of repair lifecycle events & financial records
            </p>
          </div>
          <div className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-50 text-emerald-700 dark:bg-emerald-950 dark:text-emerald-300 font-bold text-xs border border-emerald-200 dark:border-emerald-800">
            <Lock className="w-3.5 h-3.5" /> SHA-256 Polygon RPC Active
          </div>
        </div>

        {/* Ledger Table */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Repair ID</th>
                  <th className="py-3.5 px-4">Event</th>
                  <th className="py-3.5 px-4">SHA-256 Event Hash</th>
                  <th className="py-3.5 px-4">Transaction Ref</th>
                  <th className="py-3.5 px-4">Timestamp</th>
                  <th className="py-3.5 px-4">Verification</th>
                  <th className="py-3.5 px-4 text-right">Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {records.map((r) => {
                  const check = verifiedMap[r.id];

                  return (
                    <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                        {r.repair_id}
                      </td>
                      <td className="py-3 px-4 font-bold">
                        <span className="px-2 py-0.5 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-700 dark:text-slate-300">
                          {r.event_type}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-slate-400 max-w-[180px] truncate" title={r.event_hash}>
                        {r.event_hash}
                      </td>
                      <td className="py-3 px-4 font-mono text-[10px] text-indigo-500 max-w-[140px] truncate" title={r.transaction_ref}>
                        {r.transaction_ref}
                      </td>
                      <td className="py-3 px-4 font-mono text-slate-400 text-[11px]" suppressHydrationWarning>
                        {formatDateTime(r.event_timestamp)}
                      </td>
                      <td className="py-3 px-4">
                        {check ? (
                          check.status ? (
                            <span className="inline-flex items-center gap-1 font-extrabold text-emerald-600 dark:text-emerald-400 bg-emerald-50 dark:bg-emerald-950 px-2.5 py-0.5 rounded-full border border-emerald-200">
                              <CheckCircle2 className="w-3.5 h-3.5" /> VERIFIED ✓
                            </span>
                          ) : (
                            <span className="inline-flex items-center gap-1 font-extrabold text-rose-600 dark:text-rose-400 bg-rose-50 dark:bg-rose-950 px-2.5 py-0.5 rounded-full border border-rose-200">
                              <AlertTriangle className="w-3.5 h-3.5" /> FAILED ⚠
                            </span>
                          )
                        ) : (
                          <span className="text-slate-400 font-semibold text-[11px]">Unchecked</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right">
                        <button
                          onClick={() => handleVerify(r.id, r.repair_id, r.event_type, r.event_timestamp)}
                          className="px-3 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1 transition-colors ml-auto"
                        >
                          <RefreshCw className="w-3 h-3" /> Verify Record
                        </button>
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
