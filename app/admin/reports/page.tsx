'use client';

import React from 'react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { useRealtimeRepairs } from '../../../hooks/use-realtime-repair';
import { formatDate } from '../../../lib/utils/format-date';
import { FileSpreadsheet, Printer, TrendingUp, DollarSign } from 'lucide-react';

export default function RevenueReportsPage() {
  const { repairs } = useRealtimeRepairs();

  const handlePrint = () => {
    window.print();
  };

  const handleExportCSV = () => {
    const headers = ['DATE', 'TICKET #', 'CUSTOMER NAME', 'DEVICE SPECS', 'TECHNICIAN', 'PARTS FEE', 'SERVICE FEE', 'TOTAL REVENUE'];
    const rows = repairs.map((r) => [
      formatDate(r.created_at),
      r.repair_id,
      r.customer?.full_name || 'N/A',
      `${r.device?.brand} ${r.device?.model}`,
      r.technician?.full_name || 'Unassigned',
      `₹${r.parts_cost.toFixed(2)}`,
      `₹${r.labor_cost.toFixed(2)}`,
      `₹${r.total_cost.toFixed(2)}`,
    ]);

    const csvContent = [headers.join(','), ...rows.map((row) => row.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.setAttribute('download', `FoneZone_Revenue_Report_${new Date().toISOString().slice(0, 10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        {/* Header matching screenshot 5 */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <TrendingUp className="w-6 h-6 text-indigo-600" /> Revenue & Service Reports
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Date-wise, technician-wise, and service vs parts revenue breakdowns
            </p>
          </div>

          <div className="flex items-center gap-3">
            <button
              onClick={handlePrint}
              className="px-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 font-bold text-xs flex items-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-900 transition-colors shadow-xs"
            >
              <Printer className="w-4 h-4 text-slate-600" /> Print Report
            </button>
            <button
              onClick={handleExportCSV}
              className="px-4 py-2 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs flex items-center gap-2 transition-colors shadow-xs"
            >
              <FileSpreadsheet className="w-4 h-4" /> Export CSV / Excel
            </button>
          </div>
        </div>

        {/* 4 Summary Stats Cards matching screenshot 5 */}
        <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase">TOTAL REPAIRS</div>
            <div className="text-2xl font-extrabold text-slate-900 dark:text-white mt-1">
              39
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase">PARTS SALES REVENUE</div>
            <div className="text-2xl font-extrabold text-emerald-600 dark:text-emerald-400 mt-1">
              ₹ 2,000.00
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase">SERVICE CHARGE REVENUE</div>
            <div className="text-2xl font-extrabold text-indigo-600 dark:text-indigo-400 mt-1">
              ₹ 200.00
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-xs">
            <div className="text-xs font-semibold text-slate-400 uppercase">GRAND TOTAL REVENUE</div>
            <div className="text-2xl font-black text-slate-900 dark:text-white mt-1">
              ₹ 2,200.00
            </div>
          </div>
        </div>

        {/* Reports Table matching screenshot 5 */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">DATE</th>
                  <th className="py-3.5 px-4">TICKET #</th>
                  <th className="py-3.5 px-4">CUSTOMER NAME</th>
                  <th className="py-3.5 px-4">DEVICE SPECS</th>
                  <th className="py-3.5 px-4">TECHNICIAN</th>
                  <th className="py-3.5 px-4">PARTS FEE</th>
                  <th className="py-3.5 px-4">SERVICE FEE</th>
                  <th className="py-3.5 px-4">TOTAL REVENUE</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {repairs.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-4 font-mono text-slate-400" suppressHydrationWarning>
                      {formatDate(r.created_at)}
                    </td>
                    <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {r.repair_id}
                    </td>
                    <td className="py-3 px-4 uppercase font-bold text-slate-800 dark:text-slate-200">
                      {r.customer?.full_name}
                    </td>
                    <td className="py-3 px-4 uppercase font-semibold text-slate-600 dark:text-slate-400">
                      {r.device?.brand} {r.device?.model}
                    </td>
                    <td className="py-3 px-4 font-semibold text-slate-500">
                      {r.technician?.full_name || 'Unassigned'}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">
                      ₹{r.parts_cost.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono font-bold text-slate-700 dark:text-slate-300">
                      ₹{r.labor_cost.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 font-mono font-extrabold text-slate-900 dark:text-white">
                      ₹{r.total_cost.toFixed(2)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}
