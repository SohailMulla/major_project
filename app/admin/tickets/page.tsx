'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { useRealtimeRepairs } from '../../../hooks/use-realtime-repair';
import { foneZoneStore } from '../../../lib/supabase/store';
import { RepairStatus } from '../../../lib/types/database';
import {
  Ticket,
  Search,
  Wrench,
  Trash2,
  Eye,
  Plus,
  CheckCircle2,
  DollarSign,
  X,
  Printer,
  ShieldCheck,
} from 'lucide-react';

export default function RepairTicketsManagementPage() {
  const router = useRouter();
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [techFilter, setTechFilter] = useState('ALL');

  const { repairs } = useRealtimeRepairs(searchQuery);
  const technicians = foneZoneStore.getTechnicians();

  // Drawer / Inspection Modal state
  const [selectedTicketId, setSelectedTicketId] = useState<string | null>(null);
  const selectedRepair = selectedTicketId ? foneZoneStore.getRepairById(selectedTicketId) : null;

  // Add Payment Modal State
  const [paymentAmount, setPaymentAmount] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'CASH' | 'UPI' | 'CARD'>('UPI');

  const handleTechChange = (repairId: string, techId: string) => {
    foneZoneStore.assignTechnician(repairId, techId);
  };

  const handleStatusChange = (repairId: string, newStatus: RepairStatus) => {
    foneZoneStore.updateRepairStatus(repairId, newStatus, 'Master Admin');
  };

  const handleDeleteTicket = (repairId: string) => {
    if (confirm('Are you sure you want to delete this repair ticket?')) {
      foneZoneStore.deleteRepair(repairId);
    }
  };

  const handleAddPayment = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedRepair || !paymentAmount) return;
    foneZoneStore.recordPayment(
      selectedRepair.repair_id,
      parseFloat(paymentAmount),
      paymentMethod
    );
    setPaymentAmount('');
  };

  const filteredRepairs = repairs.filter((r) => {
    if (statusFilter !== 'ALL' && r.current_status !== statusFilter) return false;
    if (techFilter !== 'ALL' && r.technician_id !== techFilter) return false;
    return true;
  });

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Ticket className="w-6 h-6 text-indigo-600" /> Repair Tickets Management
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Search, inspect, manage, or delete customer repair jobs
            </p>
          </div>
        </div>

        {/* Search & Filter Bar matching reference screenshot 4 */}
        <div className="bg-white dark:bg-slate-950 p-4 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col md:flex-row gap-3">
          <div className="relative flex-1">
            <Search className="w-4 h-4 absolute left-3.5 top-3 text-slate-400" />
            <input
              type="text"
              placeholder="Search Ticket #, Customer, Mobile, IMEI..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="w-full pl-10 pr-4 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
            />
          </div>

          <div className="flex gap-3">
            <select
              value={statusFilter}
              onChange={(e) => setStatusFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Repair Statuses</option>
              <option value="RECEIVED">Pending Review / Received</option>
              <option value="REPAIR_IN_PROGRESS">Under Repair</option>
              <option value="READY_FOR_PICKUP">Ready for Pickup</option>
              <option value="COMPLETED">Completed</option>
            </select>

            <select
              value={techFilter}
              onChange={(e) => setTechFilter(e.target.value)}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-semibold text-slate-700 dark:text-slate-300 focus:outline-none"
            >
              <option value="ALL">All Technicians</option>
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Repairs Table matching screenshot 4 */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Ticket #</th>
                  <th className="py-3.5 px-4">Customer Name & Mobile</th>
                  <th className="py-3.5 px-4">Device Details (IMEI)</th>
                  <th className="py-3.5 px-4">Type</th>
                  <th className="py-3.5 px-4">Assigned Tech</th>
                  <th className="py-3.5 px-4">Status</th>
                  <th className="py-3.5 px-4">Total Charge</th>
                  <th className="py-3.5 px-4 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {filteredRepairs.map((r) => (
                  <tr key={r.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                    <td className="py-3 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                      {r.repair_id}
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold text-slate-900 dark:text-white uppercase">
                        {r.customer?.full_name}
                      </div>
                      <div className="text-[11px] text-slate-400">{r.customer?.mobile_number}</div>
                    </td>
                    <td className="py-3 px-4">
                      <div className="font-bold uppercase text-slate-800 dark:text-slate-200">
                        {r.device?.brand} {r.device?.model}
                      </div>
                      <div className="text-[10px] text-slate-400 font-mono">
                        {r.device?.imei}
                      </div>
                    </td>
                    <td className="py-3 px-4">
                      <span className="px-2 py-0.5 rounded-md text-[10px] font-extrabold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase">
                        {r.problem_category}
                      </span>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={r.technician_id || ''}
                        onChange={(e) => handleTechChange(r.repair_id, e.target.value)}
                        className="px-2 py-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-xs text-indigo-600 font-semibold focus:outline-none"
                      >
                        <option value="">-- Select Tech --</option>
                        {technicians.map((t) => (
                          <option key={t.id} value={t.id}>
                            {t.full_name}
                          </option>
                        ))}
                      </select>
                    </td>
                    <td className="py-3 px-4">
                      <select
                        value={r.current_status}
                        onChange={(e) => handleStatusChange(r.repair_id, e.target.value as RepairStatus)}
                        className="px-2.5 py-1 rounded-full text-[11px] font-bold bg-amber-50 text-amber-800 dark:bg-amber-950/60 dark:text-amber-300 border border-amber-200 dark:border-amber-800 focus:outline-none"
                      >
                        <option value="RECEIVED">Pending Review</option>
                        <option value="INITIAL_INSPECTION">Initial Inspection</option>
                        <option value="DIAGNOSIS">Diagnosis</option>
                        <option value="ESTIMATE_PENDING">Estimate Pending</option>
                        <option value="ESTIMATE_APPROVED">Estimate Approved</option>
                        <option value="WAITING_FOR_PARTS">Waiting for Parts</option>
                        <option value="REPAIR_IN_PROGRESS">Under Repair</option>
                        <option value="QUALITY_CHECK">Quality Check</option>
                        <option value="READY_FOR_PICKUP">Ready for Pickup</option>
                        <option value="COMPLETED">Completed</option>
                        <option value="CANCELLED">Cancelled</option>
                      </select>
                    </td>
                    <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                      ₹{r.total_cost.toFixed(2)}
                    </td>
                    <td className="py-3 px-4 text-right">
                      <div className="flex items-center justify-end gap-1.5">
                        <button
                          onClick={() => router.push(`/admin/tickets/${r.repair_id}`)}
                          className="px-2.5 py-1 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-[11px] flex items-center gap-1 transition-colors shadow-xs"
                        >
                          <Eye className="w-3 h-3" /> Inspect
                        </button>
                        <button
                          onClick={() => handleDeleteTicket(r.repair_id)}
                          className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 transition-colors"
                        >
                          <Trash2 className="w-3 h-3" /> Delete
                        </button>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>

        {/* INSPECT DRAWER / MODAL */}
        {selectedRepair && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex justify-end">
            <div className="w-full max-w-xl bg-white dark:bg-slate-950 h-full p-6 overflow-y-auto border-l border-slate-200 dark:border-slate-800 shadow-2xl flex flex-col justify-between">
              <div className="space-y-6">
                <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-4">
                  <div>
                    <h2 className="text-xl font-black text-indigo-600 dark:text-indigo-400">
                      {selectedRepair.repair_id}
                    </h2>
                    <p className="text-xs text-slate-400">Ticket Inspection Drawer</p>
                  </div>
                  <button
                    onClick={() => setSelectedTicketId(null)}
                    className="p-2 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800"
                  >
                    <X className="w-5 h-5" />
                  </button>
                </div>

                {/* Customer Details */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-bold text-slate-400 uppercase">Customer Information</div>
                  <div className="text-sm font-bold">{selectedRepair.customer?.full_name}</div>
                  <div className="text-xs text-slate-500">Mobile: {selectedRepair.customer?.mobile_number}</div>
                  <div className="text-xs text-slate-500">Email: {selectedRepair.customer?.email || 'N/A'}</div>
                </div>

                {/* Device Details */}
                <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 space-y-1">
                  <div className="text-xs font-bold text-slate-400 uppercase">Device Specification</div>
                  <div className="text-sm font-bold">
                    {selectedRepair.device?.brand} {selectedRepair.device?.model}
                  </div>
                  <div className="text-xs text-slate-500 font-mono">IMEI: {selectedRepair.device?.imei}</div>
                </div>

                {/* Problem & Diagnosis */}
                <div className="space-y-2">
                  <div className="text-xs font-bold text-slate-400 uppercase">Reported Issue</div>
                  <p className="text-xs bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800">
                    {selectedRepair.problem_description}
                  </p>
                </div>

                {/* Payments Section */}
                <div className="p-4 rounded-xl bg-indigo-50/50 dark:bg-indigo-950/30 border border-indigo-200 dark:border-indigo-800 space-y-3">
                  <div className="flex items-center justify-between">
                    <div className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase">
                      Payment Status: {selectedRepair.payment_status}
                    </div>
                    <div className="text-sm font-black text-indigo-600 dark:text-indigo-400">
                      Total: ₹{selectedRepair.total_cost.toFixed(2)}
                    </div>
                  </div>

                  <form onSubmit={handleAddPayment} className="flex gap-2 pt-2 border-t border-indigo-100 dark:border-indigo-900">
                    <input
                      type="number"
                      placeholder="Enter amount ₹"
                      value={paymentAmount}
                      onChange={(e) => setPaymentAmount(e.target.value)}
                      className="flex-1 px-3 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                    />
                    <select
                      value={paymentMethod}
                      onChange={(e) => setPaymentMethod(e.target.value as any)}
                      className="px-2 py-1.5 rounded-lg border border-slate-200 dark:border-slate-800 text-xs"
                    >
                      <option value="UPI">UPI</option>
                      <option value="CASH">CASH</option>
                      <option value="CARD">CARD</option>
                    </select>
                    <button
                      type="submit"
                      className="px-3 py-1.5 bg-indigo-600 text-white font-bold text-xs rounded-lg hover:bg-indigo-700"
                    >
                      Record Payment
                    </button>
                  </form>
                </div>
              </div>

              <div className="pt-6 border-t border-slate-100 dark:border-slate-800 flex gap-3">
                <button
                  onClick={() => window.print()}
                  className="flex-1 py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-xs flex items-center justify-center gap-2 hover:bg-slate-100 dark:hover:bg-slate-900"
                >
                  <Printer className="w-4 h-4" /> Print Ticket Receipt
                </button>
                <button
                  onClick={() => setSelectedTicketId(null)}
                  className="py-2.5 px-4 rounded-xl bg-slate-900 text-white font-bold text-xs hover:bg-slate-800"
                >
                  Close
                </button>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
