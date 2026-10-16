'use client';

import React, { useState, useEffect } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../../components/layout/Navbar';
import { Footer } from '../../components/layout/Footer';
import { useRealtimeRepairs } from '../../hooks/use-realtime-repair';
import { foneZoneStore } from '../../lib/supabase/store';
import { RepairStatus, Technician } from '../../lib/types/database';
import {
  Wrench,
  Clock,
  CheckCircle2,
  AlertCircle,
  FileText,
  Send,
  UserCheck,
  TrendingUp,
  DollarSign,
  Lock,
  Eye,
  Edit,
  ShieldAlert,
  Sparkles,
  MessageSquare,
  X,
  Check,
} from 'lucide-react';

export default function TechnicianWorkspacePage() {
  const router = useRouter();
  const { repairs } = useRealtimeRepairs();
  const technicians = foneZoneStore.getTechnicians();

  // Logged-in technician session
  const [currentTech, setCurrentTech] = useState<Technician | null>(null);
  const [viewFilter, setViewFilter] = useState<'MY_JOBS' | 'ALL_JOBS'>('MY_JOBS');

  // Form states for updating assigned job charges & diagnosis
  const [activeJobId, setActiveJobId] = useState<string | null>(null);
  const [diagnosisText, setDiagnosisText] = useState('');
  const [repairNotesText, setRepairNotesText] = useState('');
  const [serviceChargeInput, setServiceChargeInput] = useState<string>('');
  const [partsChargeInput, setPartsChargeInput] = useState<string>('');
  const [techPartQuality, setTechPartQuality] = useState<'ORIGINAL' | 'AFTER_MARKET_COPY'>('ORIGINAL');

  // Price revision request modal states
  const [showRevisionModal, setShowRevisionModal] = useState(false);
  const [revisionReason, setRevisionReason] = useState('');
  const [proposedParts, setProposedParts] = useState('');
  const [proposedService, setProposedService] = useState('');

  useEffect(() => {
    // Check logged-in session
    const sessionStr = localStorage.getItem('fonezone_session');
    if (sessionStr) {
      try {
        const session = JSON.parse(sessionStr);
        if (session.role === 'TECHNICIAN' && session.email) {
          const found = technicians.find((t) => t.email.toLowerCase() === session.email.toLowerCase());
          if (found) {
            setCurrentTech(found);
            return;
          }
        }
      } catch (err) {
        console.error('Session error', err);
      }
    }
    // Fallback to first active technician
    if (technicians.length > 0) {
      setCurrentTech(technicians[0]);
    }
  }, []);

  const loggedInTechId = currentTech?.id || 'tech-1';

  // Metrics calculations for logged-in technician
  const myRepairs = repairs.filter((r) => r.technician_id === loggedInTechId);
  const myCompletedJobs = myRepairs.filter((r) => r.current_status === 'COMPLETED' || r.current_status === 'READY_FOR_PICKUP');
  const myActiveJobs = myRepairs.filter((r) => r.current_status !== 'COMPLETED' && r.current_status !== 'CANCELLED');

  // Earning calculation: SUM OF SERVICE CHARGES (labor_cost) ONLY (excluding parts cost)
  const myServiceRevenue = myRepairs.reduce((sum, r) => sum + (r.labor_cost || 0), 0);
  const myTotalGenerated = myRepairs.reduce((sum, r) => sum + (r.total_cost || 0), 0);

  // Filtered jobs list based on tab
  const displayedJobs = viewFilter === 'MY_JOBS' ? myRepairs : repairs;

  const handleUpdateStatus = (jobId: string, status: RepairStatus, assignedTechId?: string) => {
    // Permission check: Only assigned tech or admin can edit
    if (assignedTechId && assignedTechId !== loggedInTechId) {
      alert('Permission Denied: You can only update repair jobs assigned to you.');
      return;
    }
    foneZoneStore.updateRepairStatus(jobId, status, currentTech?.full_name || 'Technician');
  };

  const handleSaveDiagnosisAndCharges = (e: React.FormEvent) => {
    e.preventDefault();
    const selectedJob = repairs.find((j) => j.id === activeJobId || j.repair_id === activeJobId);
    if (!selectedJob) return;

    if (selectedJob.technician_id && selectedJob.technician_id !== loggedInTechId) {
      alert('Permission Denied: You cannot edit prices or diagnosis for jobs assigned to another technician.');
      return;
    }

    const pCost = parseFloat(partsChargeInput) || selectedJob.parts_cost || 0;
    const sCost = parseFloat(serviceChargeInput) || selectedJob.labor_cost || 0;

    foneZoneStore.updateRepairCharges(
      selectedJob.repair_id,
      pCost,
      sCost,
      selectedJob.warranty_period,
      repairNotesText || selectedJob.repair_notes,
      true, // Lock price on save
      techPartQuality
    );

    if (diagnosisText) {
      selectedJob.diagnosis = diagnosisText;
    }

    alert('Diagnosis & repair prices saved and locked successfully! Admin can now view updated rates in real-time.');
  };

  const handleSendRevisionRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!activeJobId) return;
    if (!revisionReason.trim()) {
      alert('Please enter a reason message for Master Admin explaining why price modification is needed.');
      return;
    }

    const propP = parseFloat(proposedParts) || 0;
    const propS = parseFloat(proposedService) || 0;

    foneZoneStore.requestPriceRevision(activeJobId, revisionReason, propP, propS);
    setShowRevisionModal(false);
    setRevisionReason('');
    setProposedParts('');
    setProposedService('');
    alert('Price revision request & message sent to Master Admin pop-up alert successfully!');
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header & Tech Profile Switcher */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-6 h-6 text-amber-500" /> Technician Workbench & Earnings Dashboard
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              View all shop repair jobs, manage assigned work, and track your personal service earnings
            </p>
          </div>

          <div className="flex items-center gap-2">
            <span className="text-xs font-bold text-slate-400">ACTIVE PROFILE:</span>
            <select
              value={loggedInTechId}
              onChange={(e) => {
                const found = technicians.find((t) => t.id === e.target.value);
                if (found) setCurrentTech(found);
              }}
              className="px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-amber-50 dark:bg-amber-950 text-xs font-bold text-amber-800 dark:text-amber-300 focus:outline-none"
            >
              {technicians.map((t) => (
                <option key={t.id} value={t.id}>
                  {t.full_name} ({t.specialization})
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* TECHNICIAN PERSONAL EARNINGS & PERFORMANCE DASHBOARD */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
          {/* Service Charge Earnings (Excluding Parts Price) */}
          <div className="bg-emerald-500 text-white p-5 rounded-2xl shadow-md border border-emerald-600 space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-emerald-100 flex items-center justify-between">
              MY SERVICE REVENUE / EARNINGS <DollarSign className="w-5 h-5 text-emerald-200" />
            </div>
            <div className="text-3xl font-black">₹ {myServiceRevenue.toLocaleString()}</div>
            <div className="text-[10px] text-emerald-100 font-medium">
              ✓ Service Labor Charges Earned (Excluding Parts Price)
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              JOBS COMPLETED BY ME <CheckCircle2 className="w-5 h-5 text-emerald-500" />
            </div>
            <div className="text-3xl font-black text-slate-900 dark:text-white">
              {myCompletedJobs.length}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Finished Repairs</div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              ACTIVE ASSIGNED JOBS <Clock className="w-5 h-5 text-amber-500" />
            </div>
            <div className="text-3xl font-black text-amber-600 dark:text-amber-400">
              {myActiveJobs.length}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">In Progress / Pending</div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-1">
            <div className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center justify-between">
              TOTAL GENERATED (PARTS + SERVICE) <TrendingUp className="w-5 h-5 text-indigo-500" />
            </div>
            <div className="text-3xl font-black text-indigo-600 dark:text-indigo-400">
              ₹ {myTotalGenerated.toLocaleString()}
            </div>
            <div className="text-[10px] text-slate-500 font-medium">Gross Repair Turnaround</div>
          </div>
        </div>

        {/* View Filter Switcher: My Jobs vs All Shop Jobs */}
        <div className="flex items-center gap-2 bg-white dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs max-w-md">
          <button
            onClick={() => setViewFilter('MY_JOBS')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              viewFilter === 'MY_JOBS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            My Assigned Jobs ({myRepairs.length})
          </button>
          <button
            onClick={() => setViewFilter('ALL_JOBS')}
            className={`flex-1 py-2 px-3 rounded-xl text-xs font-bold transition-all ${
              viewFilter === 'ALL_JOBS'
                ? 'bg-indigo-600 text-white shadow-xs'
                : 'text-slate-600 dark:text-slate-400 hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            All Shop Repair Jobs ({repairs.length})
          </button>
        </div>

        {/* Jobs List Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400">
              {viewFilter === 'MY_JOBS' ? 'MY ASSIGNED REPAIR QUEUE' : 'ALL SHOP REPAIRS QUEUE'}
            </h3>

            {displayedJobs.length === 0 ? (
              <div className="p-12 text-center bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 text-slate-400">
                No repair jobs found.
              </div>
            ) : (
              displayedJobs.map((job) => {
                const isAssignedToMe = job.technician_id === loggedInTechId;

                return (
                  <div
                    key={job.id}
                    className={`bg-white dark:bg-slate-950 p-6 rounded-2xl border shadow-xs space-y-4 transition-all ${
                      isAssignedToMe
                        ? 'border-indigo-200 dark:border-indigo-900 ring-1 ring-indigo-500/10'
                        : 'border-slate-200 dark:border-slate-800 opacity-90'
                    }`}
                  >
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-slate-100 dark:border-slate-800 pb-3">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className="font-extrabold text-indigo-600 dark:text-indigo-400 text-lg">
                            {job.repair_id}
                          </span>
                          <span className="px-2.5 py-0.5 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300">
                            {job.current_status.replace(/_/g, ' ')}
                          </span>

                          {!isAssignedToMe && (
                            <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-bold bg-slate-100 text-slate-700 dark:bg-slate-900 dark:text-slate-400 border border-slate-200">
                              <Lock className="w-3 h-3 text-slate-400" /> Read-Only ({job.technician?.full_name || 'Unassigned'})
                            </span>
                          )}
                        </div>
                        <div className="text-sm font-bold text-slate-800 dark:text-slate-200 mt-1">
                          {job.device?.brand} {job.device?.model}
                        </div>
                      </div>

                      <div className="text-xs text-slate-400 font-mono">
                        IMEI: {job.device?.imei}
                      </div>
                    </div>

                    <div className="space-y-2 text-xs">
                      <div>
                        <strong className="text-slate-400 uppercase">Problem:</strong>{' '}
                        <span className="text-slate-800 dark:text-slate-200 font-medium">{job.problem_description}</span>
                      </div>

                      {job.part_quality_preference && (
                        <div>
                          <strong className="text-indigo-500 uppercase">Part Choice:</strong>{' '}
                          <span className="font-bold text-indigo-700 dark:text-indigo-300">
                            {job.part_quality_preference === 'ORIGINAL' ? 'Original OEM' : 'After-Market Copy'} ({job.selected_hardware_component || 'Hardware Component'})
                          </span>
                        </div>
                      )}

                      <div className="flex items-center gap-4 text-slate-600 dark:text-slate-400 font-mono pt-1">
                        <div>Service Fee: <strong className="text-emerald-600">₹{(job.labor_cost || 0).toFixed(2)}</strong></div>
                        <div>Parts Fee: <strong>₹{(job.parts_cost || 0).toFixed(2)}</strong></div>
                        <div>Total: <strong className="text-slate-900 dark:text-white">₹{(job.total_cost || 0).toFixed(2)}</strong></div>
                      </div>
                    </div>

                    {/* Controls: Editable for assigned jobs, Disabled/Read-Only for other tech jobs */}
                    <div className="pt-3 border-t border-slate-100 dark:border-slate-800 flex flex-wrap items-center justify-between gap-2">
                      {isAssignedToMe ? (
                        <>
                          <div className="flex flex-wrap gap-2">
                            <button
                              onClick={() => handleUpdateStatus(job.repair_id, 'DIAGNOSIS', job.technician_id)}
                              className="px-3 py-1.5 rounded-lg bg-slate-100 hover:bg-slate-200 dark:bg-slate-900 dark:hover:bg-slate-800 text-slate-700 dark:text-slate-300 font-bold text-xs"
                            >
                              Start Diagnosis
                            </button>

                            <button
                              onClick={() => handleUpdateStatus(job.repair_id, 'REPAIR_IN_PROGRESS', job.technician_id)}
                              className="px-3 py-1.5 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs"
                            >
                              In Progress
                            </button>

                            <button
                              onClick={() => handleUpdateStatus(job.repair_id, 'QUALITY_CHECK', job.technician_id)}
                              className="px-3 py-1.5 rounded-lg bg-purple-600 hover:bg-purple-700 text-white font-bold text-xs"
                            >
                              Quality Check
                            </button>

                            <button
                              onClick={() => handleUpdateStatus(job.repair_id, 'READY_FOR_PICKUP', job.technician_id)}
                              className="px-3 py-1.5 rounded-lg bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs"
                            >
                              Mark Ready
                            </button>

                            {/* Manual WhatsApp Customer Notification Button */}
                            <button
                              onClick={() => {
                                const phone = job.customer?.mobile_number?.replace(/\D/g, '') || '';
                                const customerName = job.customer?.full_name || 'Customer';
                                const deviceModel = job.device?.model || 'Mobile Device';
                                const statusLabel = job.current_status.replace(/_/g, ' ');
                                const msg = encodeURIComponent(
                                  `Hello ${customerName}, update regarding your repair ticket *${job.repair_id}* at FoneZone:\n\n` +
                                  `📱 Device: ${deviceModel}\n` +
                                  `⚡ Current Status: *${statusLabel}*\n` +
                                  `💰 Total Estimate: ₹${(job.total_cost || 0).toFixed(2)}\n\n` +
                                  `Track live progress: https://fonezone.com/track/${job.repair_id}\n\n` +
                                  `Thank you for trusting FoneZone!`
                                );
                                window.open(`https://api.whatsapp.com/send?phone=${phone}&text=${msg}`, '_blank');
                              }}
                              className="px-3 py-1.5 rounded-lg bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-1.5 shadow-xs transition-colors"
                              title="Send WhatsApp status update to customer"
                            >
                              <MessageSquare className="w-3.5 h-3.5" /> WhatsApp Customer
                            </button>
                          </div>

                          <button
                            onClick={() => {
                              setActiveJobId(job.repair_id);
                              setDiagnosisText(job.diagnosis || '');
                              setRepairNotesText(job.repair_notes || '');
                              setServiceChargeInput(job.labor_cost ? String(job.labor_cost) : '');
                              setPartsChargeInput(job.parts_cost ? String(job.parts_cost) : '');
                            }}
                            className="px-3 py-1.5 rounded-lg border border-indigo-200 dark:border-indigo-800 bg-indigo-50 dark:bg-indigo-950 font-bold text-xs text-indigo-700 dark:text-indigo-300 flex items-center gap-1 hover:bg-indigo-100"
                          >
                            <Edit className="w-3.5 h-3.5" /> Edit Diagnosis & Service Price
                          </button>
                        </>
                      ) : (
                        <div className="w-full flex items-center justify-between text-xs text-slate-400 bg-slate-50 dark:bg-slate-900 p-2 rounded-lg border border-slate-200 dark:border-slate-800">
                          <span className="flex items-center gap-1 font-semibold">
                            <Lock className="w-3.5 h-3.5 text-slate-400" /> Assigned to {job.technician?.full_name || 'another technician'}
                          </span>
                          <span className="font-mono text-[11px]">Read-Only View</span>
                        </div>
                      )}
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {/* Side Drawer Form for Assigned Job Input */}
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-6 self-start">
            <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
              <Wrench className="w-4 h-4 text-amber-500" /> Technical & Service Fee Input
            </h3>

            {activeJobId ? (
              (() => {
                const currentJob = repairs.find((j) => j.id === activeJobId || j.repair_id === activeJobId);
                const isPriceLocked = currentJob?.price_locked === true;
                const isRequestPending = currentJob?.price_change_requested === true;

                return (
                  <form onSubmit={handleSaveDiagnosisAndCharges} className="space-y-4 text-xs">
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Selected Job: <strong className="text-indigo-600">{activeJobId}</strong>
                      </label>
                    </div>

                    {/* Original OEM vs Copy Part Selector */}
                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1.5 flex items-center gap-1">
                        <Sparkles className="w-3.5 h-3.5 text-amber-500" /> Component Quality Selection
                      </label>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => setTechPartQuality('ORIGINAL')}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            techPartQuality === 'ORIGINAL'
                              ? 'border-indigo-600 bg-indigo-50/80 dark:bg-indigo-950 font-bold text-indigo-700 dark:text-indigo-300'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600'
                          }`}
                        >
                          <div className="text-[11px]">🌟 Original OEM</div>
                          <div className="text-[9px] text-slate-400 font-medium">90-Day Warranty</div>
                        </button>

                        <button
                          type="button"
                          onClick={() => setTechPartQuality('AFTER_MARKET_COPY')}
                          className={`p-2.5 rounded-xl border text-left transition-all ${
                            techPartQuality === 'AFTER_MARKET_COPY'
                              ? 'border-amber-500 bg-amber-50/80 dark:bg-amber-950 font-bold text-amber-700 dark:text-amber-300'
                              : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-slate-600'
                          }`}
                        >
                          <div className="text-[11px]">📦 Copy Part</div>
                          <div className="text-[9px] text-slate-400 font-medium">30-Day Warranty</div>
                        </button>
                      </div>
                    </div>

                    {/* Price Input Fields (Locked if saved) */}
                    <div className="space-y-2">
                      {isPriceLocked && (
                        <div className="p-2.5 rounded-xl bg-slate-100 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-[11px] font-bold text-slate-700 dark:text-slate-300 flex items-center justify-between">
                          <span className="flex items-center gap-1.5">
                            <Lock className="w-3.5 h-3.5 text-rose-500" /> Price Locked by Saved State
                          </span>
                          <span className="text-[10px] bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 px-2 py-0.5 rounded-md">
                            Locked
                          </span>
                        </div>
                      )}

                      <div className="grid grid-cols-2 gap-3">
                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Service Charge / Earnings (₹)
                          </label>
                          <input
                            type="number"
                            placeholder="0"
                            disabled={isPriceLocked}
                            value={serviceChargeInput}
                            onChange={(e) => setServiceChargeInput(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          />
                        </div>

                        <div>
                          <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                            Parts Charge (₹)
                          </label>
                          <input
                            type="number"
                            placeholder="0"
                            disabled={isPriceLocked}
                            value={partsChargeInput}
                            onChange={(e) => setPartsChargeInput(e.target.value)}
                            className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none disabled:opacity-60 disabled:cursor-not-allowed"
                          />
                        </div>
                      </div>
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Technical Diagnosis Remarks
                      </label>
                      <textarea
                        rows={3}
                        value={diagnosisText}
                        onChange={(e) => setDiagnosisText(e.target.value)}
                        placeholder="Enter detailed hardware diagnosis..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                      />
                    </div>

                    <div>
                      <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                        Internal Repair Notes
                      </label>
                      <textarea
                        rows={2}
                        value={repairNotesText}
                        onChange={(e) => setRepairNotesText(e.target.value)}
                        placeholder="Internal technician notes..."
                        className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                      />
                    </div>

                    {/* Action Buttons: Save & Lock OR Request Revision */}
                    <div className="space-y-2 pt-2">
                      {!isPriceLocked ? (
                        <div className="flex gap-2">
                          <button
                            type="submit"
                            className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center justify-center gap-1 shadow-xs transition-colors"
                          >
                            <Send className="w-3.5 h-3.5" /> Save Diagnosis & Lock Price
                          </button>
                          <button
                            type="button"
                            onClick={() => setActiveJobId(null)}
                            className="py-2.5 px-3 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-xs"
                          >
                            Cancel
                          </button>
                        </div>
                      ) : (
                        <div className="space-y-2">
                          {isRequestPending ? (
                            <div className="p-3 rounded-xl bg-amber-50 dark:bg-amber-950 border border-amber-200 dark:border-amber-800 text-xs text-amber-800 dark:text-amber-300 font-semibold space-y-1">
                              <div className="flex items-center gap-1.5 font-bold">
                                <Clock className="w-4 h-4 text-amber-600 animate-spin" /> Price Change Request Sent to Admin
                              </div>
                              <p className="text-[11px] opacity-90">
                                Message: "{currentJob?.price_change_request_reason}"
                              </p>
                              <div className="text-[10px] text-amber-600">Awaiting Master Admin pop-up approval...</div>
                            </div>
                          ) : (
                            <button
                              type="button"
                              onClick={() => {
                                setProposedParts(partsChargeInput || String(currentJob?.parts_cost || 0));
                                setProposedService(serviceChargeInput || String(currentJob?.labor_cost || 0));
                                setShowRevisionModal(true);
                              }}
                              className="w-full py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs flex items-center justify-center gap-2 shadow-md shadow-amber-500/20 transition-all"
                            >
                              <MessageSquare className="w-4 h-4" /> Request Price Revision from Admin
                            </button>
                          )}

                          <button
                            type="button"
                            onClick={() => setActiveJobId(null)}
                            className="w-full py-2 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-xs text-slate-500"
                          >
                            Close Drawer
                          </button>
                        </div>
                      )}
                    </div>
                  </form>
                );
              })()
            ) : (
              <div className="text-xs text-slate-400 py-6 text-center space-y-2">
                <FileText className="w-8 h-8 text-slate-300 mx-auto" />
                <p>Click "Edit Diagnosis & Service Price" on any assigned repair card to set your service earnings & technical notes.</p>
              </div>
            )}
          </div>
        </div>
      </main>

      {/* POPUP MODAL DIALOG: REQUEST PRICE REVISION FROM ADMIN */}
      {showRevisionModal && (
        <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-3xl border border-slate-200 dark:border-slate-800 shadow-2xl max-w-md w-full space-y-5 animate-in fade-in zoom-in duration-150">
            <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 rounded-xl bg-amber-500 flex items-center justify-center text-white font-bold">
                  <MessageSquare className="w-4 h-4" />
                </div>
                <div>
                  <h3 className="font-extrabold text-slate-900 dark:text-white text-base">
                    Request Price Revision
                  </h3>
                  <p className="text-[11px] text-slate-400">Send custom message & requested price to Master Admin</p>
                </div>
              </div>
              <button
                onClick={() => setShowRevisionModal(false)}
                className="p-1 rounded-lg hover:bg-slate-100 dark:hover:bg-slate-800 text-slate-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            <form onSubmit={handleSendRevisionRequest} className="space-y-4 text-xs">
              <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 font-mono text-slate-600 dark:text-slate-400">
                Ticket ID: <strong className="text-indigo-600 dark:text-indigo-400">{activeJobId}</strong>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proposed Service Fee (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={proposedService}
                    onChange={(e) => setProposedService(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Proposed Parts Fee (₹)
                  </label>
                  <input
                    type="number"
                    required
                    value={proposedParts}
                    onChange={(e) => setProposedParts(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none"
                  />
                </div>
              </div>

              <div>
                <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                  Message / Reason for Master Admin <span className="text-rose-500">*</span>
                </label>
                <textarea
                  rows={3}
                  required
                  value={revisionReason}
                  onChange={(e) => setRevisionReason(e.target.value)}
                  placeholder="e.g., Vendor increased original AMOLED screen cost by ₹500..."
                  className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none focus:ring-2 focus:ring-amber-500"
                />
              </div>

              <div className="flex gap-2 pt-2">
                <button
                  type="submit"
                  className="flex-1 py-3 rounded-xl bg-amber-500 hover:bg-amber-600 text-white font-bold text-xs shadow-md shadow-amber-500/30 flex items-center justify-center gap-1.5 transition-all"
                >
                  <Send className="w-4 h-4" /> Send Request to Admin Pop-up
                </button>
                <button
                  type="button"
                  onClick={() => setShowRevisionModal(false)}
                  className="py-3 px-4 rounded-xl border border-slate-200 dark:border-slate-800 font-bold text-xs"
                >
                  Cancel
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      <Footer />
    </div>
  );
}
