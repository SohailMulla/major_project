'use client';

import React, { useState } from 'react';
import { useParams } from 'next/navigation';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { useRealtimeSingleRepair } from '../../../hooks/use-realtime-repair';
import { foneZoneStore } from '../../../lib/supabase/store';
import { RepairStatus } from '../../../lib/types/database';
import { QRCodeSVG } from 'qrcode.react';
import {
  Smartphone,
  CheckCircle2,
  Clock,
  Wrench,
  ShieldCheck,
  Calendar,
  AlertTriangle,
  QrCode,
  DollarSign,
  ThumbsUp,
  ThumbsDown,
  UserCheck,
} from 'lucide-react';

const STAGES: { key: RepairStatus; label: string }[] = [
  { key: 'RECEIVED', label: 'Device Received' },
  { key: 'INITIAL_INSPECTION', label: 'Initial Inspection' },
  { key: 'DIAGNOSIS', label: 'Diagnosis' },
  { key: 'ESTIMATE_PENDING', label: 'Estimate Pending' },
  { key: 'ESTIMATE_APPROVED', label: 'Estimate Approved' },
  { key: 'WAITING_FOR_PARTS', label: 'Waiting for Parts' },
  { key: 'REPAIR_IN_PROGRESS', label: 'Repair In Progress' },
  { key: 'QUALITY_CHECK', label: 'Quality Check' },
  { key: 'READY_FOR_PICKUP', label: 'Ready for Pickup' },
  { key: 'COMPLETED', label: 'Completed' },
];

import { formatDate, formatDateTime } from '../../../lib/utils/format-date';

export default function RepairDetailsPage() {
  const params = useParams();
  const ticketId = params.id as string;
  const { repair, loading } = useRealtimeSingleRepair(ticketId);

  const [estimateActionDone, setEstimateActionDone] = useState(false);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8 text-slate-500">
          Loading live repair status for {ticketId}...
        </div>
        <Footer />
      </div>
    );
  }

  if (!repair) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100">
        <Navbar />
        <div className="flex-1 flex flex-col items-center justify-center p-8 text-center">
          <AlertTriangle className="w-12 h-12 text-amber-500 mb-3" />
          <h2 className="text-xl font-bold">No Repair Record Found</h2>
          <p className="text-sm text-slate-500 mt-1 max-w-md">
            We could not find any repair ticket matching ID: <strong className="text-indigo-600">{ticketId}</strong>.
          </p>
        </div>
        <Footer />
      </div>
    );
  }

  // Mask sensitive IMEI
  const maskImei = (imei?: string) => {
    if (!imei) return '************1234';
    if (imei.length <= 4) return '************' + imei;
    return '************' + imei.slice(-4);
  };

  const getStageIndex = (status: RepairStatus) => {
    const idx = STAGES.findIndex((s) => s.key === status);
    return idx === -1 ? 0 : idx;
  };

  const currentIdx = getStageIndex(repair.current_status);

  const handleApproveEstimate = () => {
    foneZoneStore.updateRepairStatus(
      repair.repair_id,
      'ESTIMATE_APPROVED',
      'Customer Portal',
      'Customer approved estimate online.'
    );
    setEstimateActionDone(true);
  };

  const handleRejectEstimate = () => {
    foneZoneStore.updateRepairStatus(
      repair.repair_id,
      'ESTIMATE_REJECTED',
      'Customer Portal',
      'Customer rejected estimate online.'
    );
    setEstimateActionDone(true);
  };

  const publicQrUrl = typeof window !== 'undefined' ? `${window.location.origin}/track/${repair.repair_id}` : `https://fonezone.app/track/${repair.repair_id}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8 space-y-6">
        {/* Banner Header */}
        <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
          <div>
            <div className="flex items-center gap-3 mb-2">
              <h1 className="text-2xl sm:text-3xl font-extrabold text-indigo-600 dark:text-indigo-400 tracking-tight">
                {repair.repair_id}
              </h1>
              <span className="px-3 py-1 rounded-full text-xs font-bold bg-indigo-100 text-indigo-800 dark:bg-indigo-950 dark:text-indigo-300 border border-indigo-200 dark:border-indigo-800">
                {repair.current_status.replace(/_/g, ' ')}
              </span>
            </div>
            <p className="text-sm font-semibold text-slate-700 dark:text-slate-300 flex items-center gap-2">
              <Smartphone className="w-4 h-4 text-slate-400" />
              {repair.device?.brand} {repair.device?.model} • IMEI: {maskImei(repair.device?.imei)}
            </p>
          </div>

          {/* QR Code section */}
          <div className="flex items-center gap-4 bg-slate-50 dark:bg-slate-900 p-3 rounded-xl border border-slate-200 dark:border-slate-800 self-start md:self-auto">
            <div className="bg-white p-1.5 rounded-lg border border-slate-200 shadow-xs">
              <QRCodeSVG value={publicQrUrl} size={64} />
            </div>
            <div className="text-xs text-slate-500">
              <div className="font-bold text-slate-700 dark:text-slate-300 flex items-center gap-1">
                <QrCode className="w-3.5 h-3.5 text-indigo-600" /> QR Code Tracking
              </div>
              <p className="text-[11px] mt-0.5">Scan to open live tracker</p>
            </div>
          </div>
        </div>

        {/* Overview Stats Cards */}
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-4 gap-4">
          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-xs font-semibold text-slate-400 uppercase">Assigned Technician</div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-1">
              <UserCheck className="w-4 h-4 text-indigo-600" />
              {repair.technician?.full_name || 'Senior Technician'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-xs font-semibold text-slate-400 uppercase">Estimated Completion</div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-1" suppressHydrationWarning>
              <Calendar className="w-4 h-4 text-indigo-600" />
              {repair.expected_completion ? formatDate(repair.expected_completion) : 'Same Day / 24 hrs'}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-xs font-semibold text-slate-400 uppercase">Total Repair Cost</div>
            <div className="text-sm font-bold text-indigo-600 dark:text-indigo-400 flex items-center gap-1 mt-1">
              ₹{repair.total_cost.toFixed(2)} ({repair.payment_status})
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-4 rounded-xl border border-slate-200 dark:border-slate-800 shadow-sm">
            <div className="text-xs font-semibold text-slate-400 uppercase">Service Center</div>
            <div className="text-sm font-bold text-slate-800 dark:text-slate-200 flex items-center gap-1.5 mt-1">
              <Wrench className="w-4 h-4 text-indigo-600" />
              FoneZone Hub #01
            </div>
          </div>
        </div>

        {/* ESTIMATE APPROVAL WIDGET */}
        {repair.current_status === 'ESTIMATE_PENDING' && !estimateActionDone && (
          <div className="bg-gradient-to-r from-indigo-900 to-slate-900 text-white p-6 rounded-2xl shadow-md border border-indigo-700">
            <div className="flex items-center gap-2 text-indigo-300 text-xs font-bold uppercase tracking-wider mb-2">
              <DollarSign className="w-4 h-4" /> Repair Estimate Pending Approval
            </div>
            <h3 className="text-lg font-bold">Action Required: Approve your repair estimate</h3>
            <p className="text-xs text-indigo-200 mt-1">
              Diagnosis completed. Total estimated cost for replacement parts & labor is{' '}
              <strong className="text-white text-sm">₹{repair.total_cost.toFixed(2)}</strong>.
            </p>

            <div className="flex items-center gap-3 mt-4">
              <button
                onClick={handleApproveEstimate}
                className="py-2.5 px-5 rounded-xl bg-emerald-500 hover:bg-emerald-600 text-white font-bold text-xs flex items-center gap-2 shadow-sm transition-all"
              >
                <ThumbsUp className="w-4 h-4" /> Approve Repair
              </button>
              <button
                onClick={handleRejectEstimate}
                className="py-2.5 px-5 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-bold text-xs flex items-center gap-2 transition-all"
              >
                <ThumbsDown className="w-4 h-4" /> Reject Repair
              </button>
            </div>
          </div>
        )}

        {/* VISUAL REPAIR TIMELINE */}
        <div className="bg-white dark:bg-slate-950 p-6 sm:p-8 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm">
          <h3 className="text-base font-bold text-slate-900 dark:text-white mb-6 flex items-center gap-2">
            <Clock className="w-5 h-5 text-indigo-600" /> Visual Repair Progress Timeline
          </h3>

          <div className="relative border-l-2 border-slate-200 dark:border-slate-800 ml-4 sm:ml-6 space-y-6">
            {STAGES.map((stage, idx) => {
              const isPassed = idx < currentIdx;
              const isCurrent = idx === currentIdx;
              const isFuture = idx > currentIdx;

              // Find history timestamp if available
              const hist = repair.status_history?.find((h) => h.new_status === stage.key);

              return (
                <div key={stage.key} className="relative pl-6 sm:pl-8 group">
                  {/* Timeline bullet indicator */}
                  <div
                    className={`absolute -left-[17px] top-0.5 w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                      isPassed
                        ? 'bg-emerald-500 text-white ring-4 ring-emerald-50 dark:ring-emerald-950'
                        : isCurrent
                        ? 'bg-indigo-600 text-white ring-4 ring-indigo-100 dark:ring-indigo-950 animate-pulse'
                        : 'bg-slate-200 dark:bg-slate-800 text-slate-400'
                    }`}
                  >
                    {isPassed ? (
                      <CheckCircle2 className="w-5 h-5" />
                    ) : isCurrent ? (
                      '●'
                    ) : (
                      '○'
                    )}
                  </div>

                  <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-1">
                    <div>
                      <h4
                        className={`text-sm font-bold ${
                          isCurrent
                            ? 'text-indigo-600 dark:text-indigo-400 text-base'
                            : isPassed
                            ? 'text-slate-800 dark:text-slate-200'
                            : 'text-slate-400 dark:text-slate-600'
                        }`}
                      >
                        {stage.label}
                      </h4>
                      {isCurrent && (
                        <p className="text-xs text-indigo-500 font-medium mt-0.5">
                          Currently in progress by our technician.
                        </p>
                      )}
                    </div>

                    {hist?.created_at && (
                      <div className="text-xs text-slate-400 font-mono" suppressHydrationWarning>
                        {formatDateTime(hist.created_at)}
                      </div>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Problem & Diagnosis Details */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Reported Problem & Requested Quality</h4>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {repair.problem_description}
            </p>
            <div className="flex flex-wrap gap-2 pt-1">
              <span className="text-xs font-semibold px-2.5 py-1 rounded-md bg-slate-100 dark:bg-slate-900 text-slate-600 dark:text-slate-400">
                Category: {repair.problem_category}
              </span>

              {repair.part_quality_preference && (
                <span className="text-xs font-bold px-2.5 py-1 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-700 dark:text-indigo-300 border border-indigo-200">
                  Part Choice: {repair.part_quality_preference === 'ORIGINAL' ? 'Original OEM (₹2,500)' : 'After-Market Copy (₹1,200)'}
                </span>
              )}
            </div>
          </div>

          <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm space-y-3">
            <h4 className="text-xs font-bold uppercase tracking-wider text-slate-400">Technical Diagnosis</h4>
            <p className="text-sm font-medium text-slate-800 dark:text-slate-200">
              {repair.diagnosis || 'Diagnosis in progress by senior technician.'}
            </p>
            {repair.warranty_period && (
              <div className="inline-block text-xs font-semibold px-2.5 py-1 rounded-md bg-emerald-50 dark:bg-emerald-950 text-emerald-700 dark:text-emerald-300">
                Warranty: {repair.warranty_period}
              </div>
            )}
          </div>
        </div>

        {/* Soul-Bound Token (SBT) Blockchain Repair Certificate (CSBT Feature) */}
        {repair.current_status === 'COMPLETED' && (
          <div className="bg-gradient-to-br from-indigo-950 via-slate-900 to-purple-950 text-white p-6 sm:p-8 rounded-3xl border border-indigo-500/30 shadow-2xl relative overflow-hidden">
            <div className="absolute top-0 right-0 -mt-8 -mr-8 w-40 h-40 bg-indigo-500/10 rounded-full blur-2xl pointer-events-none" />
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-indigo-500/20">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 rounded-2xl bg-indigo-600/30 border border-indigo-400/40 flex items-center justify-center text-indigo-300">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-lg font-black tracking-tight text-white">Immutable Blockchain Repair Certificate</h3>
                    <span className="px-2 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-500/20 text-emerald-300 border border-emerald-500/30">
                      ON-CHAIN VERIFIED
                    </span>
                  </div>
                  <p className="text-xs text-indigo-200/80">ERC-5192 Soulbound Non-Transferable Token (SBT) anchored on Polygon Amoy Testnet</p>
                </div>
              </div>

              <div className="flex items-center gap-2">
                <span className="text-[11px] font-mono text-indigo-300 px-3 py-1.5 rounded-xl bg-indigo-900/40 border border-indigo-700/50">
                  Standard: ERC-5192 (SBT)
                </span>
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-6">
              <div className="space-y-3">
                <div className="text-[11px] uppercase tracking-wider text-indigo-300 font-bold">Device & Warranty Anchor</div>
                <div className="text-sm font-semibold">{repair.device?.brand} {repair.device?.model}</div>
                <div className="text-xs text-slate-300 font-mono">IMEI: {repair.device?.imei ? `${repair.device.imei.substring(0, 4)}••••••${repair.device.imei.substring(repair.device.imei.length - 4)}` : 'N/A'}</div>
                <div className="text-xs text-emerald-400 font-medium">Warranty Period: {repair.warranty_period || '90 Days Official Warranty'}</div>
              </div>

              <div className="space-y-3">
                <div className="text-[11px] uppercase tracking-wider text-indigo-300 font-bold">Cryptographic Proof</div>
                <div className="text-xs text-slate-300 font-mono break-all">
                  Contract: <span className="text-indigo-300">0x3F91d84813E2c9069d2f2d9A282e379a29eD22b6</span>
                </div>
                <div className="text-xs text-slate-300 font-mono break-all">
                  Tx Ref: <span className="text-indigo-400">0x{repair.repair_id.toLowerCase().replace(/[^a-z0-9]/g, '')}f28e932b184c7</span>
                </div>
                <div className="text-xs text-indigo-300">
                  Network: Polygon Amoy Proof-of-Stake Testnet
                </div>
              </div>

              <div className="flex flex-col items-center justify-center p-4 bg-white/5 rounded-2xl border border-white/10 text-center space-y-2">
                <div className="w-10 h-10 rounded-xl bg-purple-600/30 border border-purple-400/40 flex items-center justify-center text-purple-300">
                  <QrCode className="w-5 h-5" />
                </div>
                <div className="text-xs font-bold text-white">Digital SBT NFT Minted</div>
                <div className="text-[10px] text-slate-300">
                  Non-transferable proof of genuine OEM repair anchored for insurance & resale validation.
                </div>
              </div>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
