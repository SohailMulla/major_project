'use client';

import React, { useState, useEffect } from 'react';
import { useParams, useRouter } from 'next/navigation';
import Link from 'next/link';
import { Navbar } from '../../../../components/layout/Navbar';
import { Footer } from '../../../../components/layout/Footer';
import { useRealtimeSingleRepair } from '../../../../hooks/use-realtime-repair';
import { foneZoneStore } from '../../../../lib/supabase/store';
import { RepairStatus } from '../../../../lib/types/database';
import { QRCodeSVG } from 'qrcode.react';
import {
  ArrowLeft,
  FileText,
  Printer,
  Trash2,
  CheckCircle2,
  ShieldCheck,
  Smartphone,
  User,
  X,
  AlertTriangle,
  Lock,
  Unlock,
  Check,
  RotateCcw,
  Sparkles,
  MessageSquare,
  ShieldAlert,
} from 'lucide-react';

export default function TicketInspectionDetailPage() {
  const params = useParams();
  const router = useRouter();
  const ticketId = params.id as string;
  const { repair, loading } = useRealtimeSingleRepair(ticketId);

  // Form states for charges & warranty matching screenshot media_1788871742009.png
  const [partsChargeInput, setPartsChargeInput] = useState<string>('');
  const [serviceChargeInput, setServiceChargeInput] = useState<string>('');
  const [warrantyDays, setWarrantyDays] = useState<number>(30);
  const [usedPartsList, setUsedPartsList] = useState<string>('');
  const [techNotes, setTechNotes] = useState<string>('');
  const [partQuality, setPartQuality] = useState<'ORIGINAL' | 'AFTER_MARKET_COPY'>('ORIGINAL');

  // Sync local form state whenever repair updates in real-time
  useEffect(() => {
    if (repair) {
      setPartsChargeInput(repair.parts_cost && repair.parts_cost > 0 ? String(repair.parts_cost) : '');
      setServiceChargeInput(repair.labor_cost && repair.labor_cost > 0 ? String(repair.labor_cost) : '');
      setTechNotes(repair.repair_notes || '');
      if (repair.part_quality_preference) {
        setPartQuality(repair.part_quality_preference);
      }
    }
  }, [repair?.parts_cost, repair?.labor_cost, repair?.repair_notes, repair?.part_quality_preference, repair?.id]);

  // Modals state
  const [activeModal, setActiveModal] = useState<'job_sheet' | 'internal_invoice' | 'customer_invoice' | null>(null);

  if (loading) {
    return (
      <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900">
        <Navbar />
        <div className="flex-1 flex items-center justify-center p-8 text-slate-500">
          Loading ticket details...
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
          <h2 className="text-xl font-bold">Ticket Not Found</h2>
          <p className="text-sm text-slate-500 mt-1">
            Could not find repair ticket ID: <strong className="text-indigo-600">{ticketId}</strong>.
          </p>
          <Link
            href="/admin/tickets"
            className="mt-4 px-4 py-2 bg-indigo-600 text-white font-bold text-xs rounded-xl"
          >
            Back to Repair Tickets
          </Link>
        </div>
        <Footer />
      </div>
    );
  }

  const technicians = foneZoneStore.getTechnicians();

  // Numerical calculations for real-time totals
  const pCost = parseFloat(partsChargeInput) || 0;
  const sCost = parseFloat(serviceChargeInput) || 0;
  const totalRevenue = pCost + sCost;

  const handleStatusChange = (newStatus: RepairStatus) => {
    foneZoneStore.updateRepairStatus(repair.repair_id, newStatus, 'Master Admin');
  };

  const handleTechChange = (techId: string) => {
    foneZoneStore.assignTechnician(repair.repair_id, techId);
  };

  const handleSaveChargesAndWarranty = (e: React.FormEvent) => {
    e.preventDefault();
    foneZoneStore.updateRepairCharges(
      repair.repair_id,
      pCost,
      sCost,
      `${warrantyDays} Days`,
      techNotes
    );
    alert(`Charges saved successfully! Parts: ₹${pCost}, Service: ₹${sCost}, Total: ₹${totalRevenue}`);
  };

  const handleDeleteTicket = () => {
    if (confirm('Are you sure you want to delete this repair ticket?')) {
      foneZoneStore.deleteRepair(repair.repair_id);
      router.push('/admin/tickets');
    }
  };

  const qrUrl = typeof window !== 'undefined' ? `${window.location.origin}/track/${repair.repair_id}` : `https://fonezone.app/track/${repair.repair_id}`;

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-6 space-y-6">
        {/* Top Bar Navigation matching screenshot media_1788870746878.png */}
        <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div className="flex items-center gap-3">
            <Link
              href="/admin/tickets"
              className="p-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 text-slate-600 dark:text-slate-300 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
            >
              <ArrowLeft className="w-5 h-5" />
            </Link>
            <div>
              <span className="text-[10px] font-extrabold uppercase tracking-wider text-slate-400">
                TICKET INSPECTION
              </span>
              <div className="flex items-center gap-3">
                <h1 className="text-2xl font-black text-indigo-600 dark:text-indigo-400">
                  {repair.repair_id}
                </h1>
                <span className="px-3 py-1 rounded-full text-xs font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 border border-amber-200 dark:border-amber-800">
                  {repair.current_status.replace(/_/g, ' ')}
                </span>
              </div>
            </div>
          </div>

          {/* Action Buttons Top Right matching screenshot media_1788870746878.png */}
          <div className="flex flex-wrap items-center gap-2">
            <button
              onClick={() => setActiveModal('job_sheet')}
              className="py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 font-bold text-xs text-slate-800 dark:text-slate-200 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-xs flex items-center gap-1.5"
            >
              <FileText className="w-3.5 h-3.5 text-indigo-600" /> Job Sheet
            </button>

            <button
              onClick={() => setActiveModal('internal_invoice')}
              className="py-2 px-3.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 font-bold text-xs text-indigo-600 dark:text-indigo-400 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors shadow-xs"
            >
              Internal Invoice
            </button>

            <button
              onClick={() => setActiveModal('customer_invoice')}
              className="py-2 px-3.5 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs transition-colors shadow-xs"
            >
              Customer Invoice (Stealth)
            </button>

            <button
              onClick={handleDeleteTicket}
              className="py-2 px-3.5 rounded-xl bg-rose-600 hover:bg-rose-700 text-white font-bold text-xs transition-colors shadow-xs flex items-center gap-1"
            >
              <Trash2 className="w-3.5 h-3.5" /> Delete Ticket
            </button>
          </div>
        </div>

        {/* Main 2-Column Grid matching screenshot media_1788870746878.png */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
          {/* Left Column (2 Cols) */}
          <div className="lg:col-span-2 space-y-6">
            {/* Customer Details Card */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <User className="w-3.5 h-3.5 text-indigo-600" /> CUSTOMER DETAILS
              </div>
              <div className="text-lg font-black text-slate-900 dark:text-white uppercase">
                {repair.customer?.full_name}
              </div>
              <div className="text-xs text-slate-500 font-mono">
                Mobile: <strong className="text-slate-800 dark:text-slate-200">{repair.customer?.mobile_number}</strong>
              </div>
              <div className="pt-2">
                <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-[10px] font-extrabold bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200">
                  <ShieldCheck className="w-3 h-3" /> Verified Customer
                </span>
              </div>
            </div>

            {/* Device & Fault Info Card */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-3">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1">
                <Smartphone className="w-3.5 h-3.5 text-indigo-600" /> DEVICE & FAULT INFO
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">Device:</div>
                <div className="text-sm font-black text-slate-900 dark:text-white uppercase">
                  {repair.device?.brand} {repair.device?.model}
                </div>
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-500">IMEI #:</div>
                <div className="text-xs font-mono font-bold text-slate-800 dark:text-slate-200">
                  {repair.device?.imei}
                </div>
              </div>
              <div>
                <div className="text-[10px] font-extrabold uppercase text-indigo-600 dark:text-indigo-400">
                  CATEGORY: {repair.problem_category}
                </div>
                {repair.part_quality_preference && (
                  <div className="mt-1 text-xs font-bold text-emerald-600 dark:text-emerald-400">
                    Customer Part Preference: {repair.part_quality_preference === 'ORIGINAL' ? 'Original OEM (₹2,500)' : 'After-Market Copy (₹1,200)'}
                  </div>
                )}
              </div>
              <div>
                <div className="text-xs font-semibold text-slate-400 mb-1">Fault Description:</div>
                <div className="p-3 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs font-medium text-slate-800 dark:text-slate-200">
                  {repair.problem_description}
                </div>
              </div>
            </div>
          </div>

          {/* Right Column (3 Cols) */}
          <div className="lg:col-span-3 space-y-6">
            {/* POP-UP / ALERT BANNER: Technician Price Revision Request */}
            {repair.price_change_requested && (
              <div className="p-5 rounded-2xl bg-amber-50 dark:bg-amber-950/60 border-2 border-amber-400 dark:border-amber-700 shadow-lg space-y-3 animate-pulse-subtle">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2 text-amber-900 dark:text-amber-200 font-extrabold text-sm">
                    <ShieldAlert className="w-5 h-5 text-amber-600 dark:text-amber-400 animate-bounce" />
                    <span>POPUP ALERT: PRICE REVISION REQUESTED BY TECHNICIAN</span>
                  </div>
                  <span className="text-[10px] font-bold px-2 py-0.5 rounded-md bg-amber-200 dark:bg-amber-900 text-amber-800 dark:text-amber-300">
                    Action Required
                  </span>
                </div>

                <div className="p-3 rounded-xl bg-white dark:bg-slate-900 border border-amber-200 dark:border-amber-800 text-xs space-y-2">
                  <div className="flex items-center justify-between text-slate-500 font-medium">
                    <span>From Technician: <strong className="text-slate-800 dark:text-slate-200">{repair.technician?.full_name || 'Assigned Technician'}</strong></span>
                    {repair.price_change_request_date && (
                      <span className="text-[10px]">{new Date(repair.price_change_request_date).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</span>
                    )}
                  </div>

                  <div className="p-2.5 rounded-lg bg-amber-50/50 dark:bg-slate-950 border border-amber-100 dark:border-slate-800 font-semibold text-slate-800 dark:text-slate-200">
                    <MessageSquare className="w-3.5 h-3.5 text-amber-600 inline mr-1.5" />
                    "{repair.price_change_request_reason || 'Technician requested price modification'}"
                  </div>

                  <div className="grid grid-cols-2 gap-2 text-[11px] pt-1">
                    <div className="p-2 rounded-lg bg-slate-100 dark:bg-slate-800">
                      <span className="text-slate-400 block font-semibold">Current Saved Price:</span>
                      <strong className="text-slate-700 dark:text-slate-300">Parts: ₹{repair.parts_cost} + Service: ₹{repair.labor_cost} = ₹{repair.total_cost}</strong>
                    </div>
                    <div className="p-2 rounded-lg bg-emerald-50 dark:bg-emerald-950 border border-emerald-200 dark:border-emerald-800">
                      <span className="text-emerald-600 dark:text-emerald-400 block font-semibold">Proposed Revision:</span>
                      <strong className="text-emerald-700 dark:text-emerald-300">Parts: ₹{repair.proposed_parts_cost || 0} + Service: ₹{repair.proposed_labor_cost || 0} = ₹{(repair.proposed_parts_cost || 0) + (repair.proposed_labor_cost || 0)}</strong>
                    </div>
                  </div>
                </div>

                <div className="flex items-center gap-3 pt-1">
                  <button
                    type="button"
                    onClick={() => {
                      foneZoneStore.approvePriceRevision(repair.repair_id);
                      alert('Price revision request approved! Price fields unlocked and updated.');
                    }}
                    className="flex-1 py-2.5 px-4 rounded-xl bg-emerald-600 hover:bg-emerald-700 text-white font-bold text-xs shadow-md shadow-emerald-600/30 transition-all flex items-center justify-center gap-1.5"
                  >
                    <Check className="w-4 h-4" /> Approve & Unlock Price
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      foneZoneStore.rejectPriceRevision(repair.repair_id);
                      alert('Price revision request rejected.');
                    }}
                    className="py-2.5 px-4 rounded-xl border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 text-slate-700 dark:text-slate-300 font-bold text-xs hover:bg-rose-50 dark:hover:bg-rose-950 text-rose-600 transition-all"
                  >
                    Reject Request
                  </button>
                </div>
              </div>
            )}

            {/* Status & Assignment Control Card matching screenshot media_1788870746878.png */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400">
                STATUS & ASSIGNMENT CONTROL
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Repair Progress Status
                  </label>
                  <select
                    value={repair.current_status}
                    onChange={(e) => handleStatusChange(e.target.value as RepairStatus)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold text-xs text-indigo-600 focus:outline-none"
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
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Assigned Technician
                  </label>
                  <select
                    value={repair.technician_id || ''}
                    onChange={(e) => handleTechChange(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-semibold text-xs text-slate-800 dark:text-slate-200 focus:outline-none"
                  >
                    <option value="">-- Unassigned --</option>
                    {technicians.map((t) => (
                      <option key={t.id} value={t.id}>
                        {t.full_name} ({t.specialization})
                      </option>
                    ))}
                  </select>
                </div>
              </div>
            </div>

            {/* ORIGINAL VS COPY PARTS SECTION CARD */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-4">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-1.5">
                  <Sparkles className="w-3.5 h-3.5 text-amber-500" /> REPAIR COMPONENT QUALITY & PARTS TYPE
                </div>
                <span className="px-2 py-0.5 rounded-md bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-[10px]">
                  {partQuality === 'ORIGINAL' ? '🌟 Original OEM' : '📦 Copy Part'}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 text-xs">
                <button
                  type="button"
                  onClick={() => {
                    setPartQuality('ORIGINAL');
                    setWarrantyDays(90);
                    foneZoneStore.updatePartQuality(repair.repair_id, 'ORIGINAL');
                  }}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all flex flex-col justify-between space-y-2 ${
                    partQuality === 'ORIGINAL'
                      ? 'border-indigo-600 bg-indigo-50/70 dark:bg-indigo-950/60 shadow-md shadow-indigo-600/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold text-slate-900 dark:text-white">
                    <span className="flex items-center gap-1.5 text-indigo-700 dark:text-indigo-300">
                      🌟 Original OEM Part
                    </span>
                    {partQuality === 'ORIGINAL' && <CheckCircle2 className="w-4 h-4 text-indigo-600" />}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    High quality, original manufacturer specification with 90-day warranty cover.
                  </p>
                  <div className="text-[10px] font-bold text-emerald-600 dark:text-emerald-400">
                    Recommended for display, motherboard & battery repairs
                  </div>
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setPartQuality('AFTER_MARKET_COPY');
                    setWarrantyDays(30);
                    foneZoneStore.updatePartQuality(repair.repair_id, 'AFTER_MARKET_COPY');
                  }}
                  className={`p-3.5 rounded-xl border-2 text-left transition-all flex flex-col justify-between space-y-2 ${
                    partQuality === 'AFTER_MARKET_COPY'
                      ? 'border-amber-500 bg-amber-50/70 dark:bg-amber-950/60 shadow-md shadow-amber-500/10'
                      : 'border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 opacity-70 hover:opacity-100'
                  }`}
                >
                  <div className="flex items-center justify-between font-extrabold text-slate-900 dark:text-white">
                    <span className="flex items-center gap-1.5 text-amber-700 dark:text-amber-300">
                      📦 After-Market Copy Part
                    </span>
                    {partQuality === 'AFTER_MARKET_COPY' && <CheckCircle2 className="w-4 h-4 text-amber-500" />}
                  </div>
                  <p className="text-[11px] text-slate-500">
                    Budget-friendly compatible replacement with standard 30-day warranty.
                  </p>
                  <div className="text-[10px] font-bold text-amber-600 dark:text-amber-400">
                    Cost-effective alternative for customer savings
                  </div>
                </button>
              </div>
            </div>

            {/* Financial Revenue Breakdown & Warranty Setup Card matching screenshot media_1788871742009.png */}
            <div className="bg-white dark:bg-slate-950 p-6 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs space-y-5">
              <div className="flex items-center justify-between">
                <div className="text-[11px] font-bold uppercase tracking-wider text-slate-400 flex items-center gap-2">
                  FINANCIAL REVENUE BREAKDOWN & WARRANTY SETUP
                  {repair.price_locked && (
                    <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 font-bold text-[10px] border border-rose-200">
                      <Lock className="w-3 h-3" /> Price Locked by Technician
                    </span>
                  )}
                </div>
                <div className="flex items-center gap-2">
                  {repair.price_locked && (
                    <button
                      type="button"
                      onClick={() => {
                        foneZoneStore.togglePriceLock(repair.repair_id, false);
                        alert('Price unlocked by Admin.');
                      }}
                      className="px-2.5 py-1 rounded-lg bg-indigo-50 dark:bg-indigo-950 text-indigo-600 dark:text-indigo-400 font-bold text-[10px] border border-indigo-200 hover:bg-indigo-100 flex items-center gap-1"
                    >
                      <Unlock className="w-3 h-3" /> Unlock Price
                    </button>
                  )}
                  <span className="text-[10px] font-bold text-indigo-600 dark:text-indigo-400">
                    Admin Rights
                  </span>
                </div>
              </div>

              <form onSubmit={handleSaveChargesAndWarranty} className="space-y-5 text-xs">
                {/* 3 Input Boxes with BLANK FIELDS by default as requested in media_1788871742009.png */}
                <div className="grid grid-cols-3 gap-3">
                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Parts Charge (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={partsChargeInput}
                      onChange={(e) => setPartsChargeInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Service Charge (₹)
                    </label>
                    <input
                      type="number"
                      placeholder="0"
                      value={serviceChargeInput}
                      onChange={(e) => setServiceChargeInput(e.target.value)}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 font-bold focus:outline-none"
                    />
                  </div>

                  <div>
                    <label className="block font-semibold text-slate-600 dark:text-slate-400 mb-1">
                      Total Revenue (₹)
                    </label>
                    <input
                      type="text"
                      readOnly
                      placeholder="0"
                      value={totalRevenue > 0 ? String(totalRevenue) : ''}
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-100 dark:bg-slate-900 font-extrabold text-emerald-600 focus:outline-none cursor-not-allowed"
                    />
                  </div>
                </div>

                {/* Set Repair Warranty Box matching screenshot media_1788870746878.png */}
                <div className="p-4 rounded-xl bg-indigo-50/60 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 space-y-3">
                  <div className="font-bold text-indigo-900 dark:text-indigo-300 flex items-center gap-1.5">
                    <ShieldCheck className="w-4 h-4 text-indigo-600" /> Set Repair Warranty Days (Default 1 Day)
                  </div>

                  <div className="flex items-center gap-3">
                    <input
                      type="number"
                      value={warrantyDays}
                      onChange={(e) => setWarrantyDays(parseInt(e.target.value) || 1)}
                      className="w-24 px-3 py-2 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 font-bold text-sm"
                    />
                    <span className="text-slate-600 dark:text-slate-400 text-xs">Days Warranty on Replaced Parts</span>

                    <div className="flex gap-1.5 ml-auto">
                      {[1, 30, 60, 90].map((d) => (
                        <button
                          key={d}
                          type="button"
                          onClick={() => setWarrantyDays(d)}
                          className={`px-3 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                            warrantyDays === d
                              ? 'bg-indigo-600 text-white'
                              : 'bg-white dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-slate-700 dark:text-slate-300'
                          }`}
                        >
                          {d} {d === 1 ? 'Day' : 'Days'}
                        </button>
                      ))}
                    </div>
                  </div>
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Used Parts Component List
                  </label>
                  <input
                    type="text"
                    value={usedPartsList}
                    onChange={(e) => setUsedPartsList(e.target.value)}
                    placeholder="Enter replaced component parts..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Technician Repair Notes
                  </label>
                  <textarea
                    rows={3}
                    value={techNotes}
                    onChange={(e) => setTechNotes(e.target.value)}
                    placeholder="Technical memory remarks..."
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <button
                  type="submit"
                  className="py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
                >
                  <CheckCircle2 className="w-4 h-4" /> Save Charges & Warranty
                </button>
              </form>
            </div>
          </div>
        </div>

        {/* PRINTABLE JOB SHEET MODAL matching screenshot media_1788870761482.png */}
        {activeModal === 'job_sheet' && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-2xl flex items-center justify-between bg-slate-900 text-white p-3 rounded-t-2xl">
              <span className="text-xs font-bold">REPAIR JOB SHEET PREVIEW</span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="py-1.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Document
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                >
                  Close Preview
                </button>
              </div>
            </div>

            <div className="w-full max-w-2xl bg-white text-slate-900 p-8 rounded-b-2xl shadow-2xl border border-slate-300 font-sans space-y-6 text-xs print:p-0 print:border-none">
              <div className="border-b-2 border-slate-900 pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-black tracking-tight">FONEZONE MOBILE SERVICE CENTER</h2>
                  <p className="text-[10px] font-semibold text-slate-600">
                    Authorised Multi-Brand Smartphone Repair & Solutions
                  </p>
                  <p className="text-[10px] text-slate-500">Phone: +91 98765 43210 | Email: support@fonezone.com</p>
                </div>
                <div className="text-right">
                  <div className="bg-slate-900 text-white px-3 py-1 font-bold text-xs rounded">REPAIR JOB SHEET</div>
                  <div className="text-sm font-black text-indigo-600 mt-1">#{repair.repair_id}</div>
                  <div className="text-[10px] text-slate-500">Date: {new Date().toLocaleDateString()}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 border border-slate-800 p-3 rounded">
                <div>
                  <div className="font-bold text-[10px] uppercase text-slate-500 mb-1">CUSTOMER DETAILS</div>
                  <div><strong>Name:</strong> {repair.customer?.full_name}</div>
                  <div><strong>Mobile:</strong> {repair.customer?.mobile_number}</div>
                  <div><strong>OTP Verified:</strong> Yes</div>
                </div>
                <div>
                  <div className="font-bold text-[10px] uppercase text-slate-500 mb-1">DEVICE SPECIFICATIONS</div>
                  <div><strong>Model:</strong> {repair.device?.brand} {repair.device?.model}</div>
                  <div><strong>IMEI #:</strong> {repair.device?.imei}</div>
                  <div><strong>CATEGORY:</strong> {repair.problem_category}</div>
                </div>
              </div>

              <div className="border border-slate-800 p-3 rounded space-y-1">
                <div className="font-bold text-[10px] uppercase text-slate-500">FAULT DESCRIPTION</div>
                <div className="font-semibold text-sm">{repair.problem_description}</div>
              </div>

              <div className="grid grid-cols-3 gap-4">
                <div className="col-span-2 border border-slate-800 p-3 rounded space-y-1 text-[11px]">
                  <div className="font-bold text-[10px] uppercase text-slate-500 mb-2">INITIAL PHYSICAL CONDITION CHECKLIST</div>
                  <div className="grid grid-cols-2 gap-2">
                    <div>[ ] Display Scratch / Crack</div>
                    <div>[ ] Back Glass Scratch</div>
                    <div>[ ] Buttons Working</div>
                    <div>[ ] SIM Tray Present</div>
                    <div>[ ] Camera Lens Intact</div>
                    <div>[ ] Liquid Damage Signs</div>
                  </div>
                </div>

                <div className="border border-slate-800 p-3 rounded flex flex-col items-center justify-center text-center">
                  <div className="font-bold text-[10px] uppercase text-slate-500 mb-1">TRACK REPAIR QR CODE</div>
                  <QRCodeSVG value={qrUrl} size={80} />
                  <span className="text-[9px] text-slate-500 mt-1">Scan for live repair status</span>
                </div>
              </div>

              <div className="text-[9px] text-slate-500 border-t border-slate-300 pt-2">
                Customer Terms: FONEZONE is not responsible for data loss during hardware/software repair. Devices not collected within 30 days of completion notification may incur storage fees.
              </div>

              <div className="pt-8 flex justify-between items-center text-[10px] text-slate-700 font-bold">
                <div>
                  <div className="w-44 border-b border-slate-400 mb-1"></div>
                  Assigned Technician Signature
                </div>
                <div>
                  <div className="w-44 border-b border-slate-400 mb-1"></div>
                  Customer Signature
                </div>
              </div>
            </div>
          </div>
        )}

        {/* PRINTABLE CUSTOMER TAX INVOICE MODAL matching screenshot media_1788870784527.png */}
        {(activeModal === 'customer_invoice' || activeModal === 'internal_invoice') && (
          <div className="fixed inset-0 z-50 bg-slate-900/70 backdrop-blur-xs flex flex-col items-center justify-center p-4 overflow-y-auto">
            <div className="w-full max-w-2xl flex items-center justify-between bg-slate-900 text-white p-3 rounded-t-2xl">
              <span className="text-xs font-bold">
                {activeModal === 'customer_invoice' ? 'CUSTOMER TAX INVOICE PREVIEW (STEALTH)' : 'INTERNAL INVOICE PREVIEW'}
              </span>
              <div className="flex items-center gap-2">
                <button
                  onClick={() => window.print()}
                  className="py-1.5 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5"
                >
                  <Printer className="w-3.5 h-3.5" /> Print Document
                </button>
                <button
                  onClick={() => setActiveModal(null)}
                  className="py-1.5 px-3 rounded-lg bg-slate-800 hover:bg-slate-700 text-slate-300 font-bold text-xs"
                >
                  Close Preview
                </button>
              </div>
            </div>

            <div className="w-full max-w-2xl bg-white text-slate-900 p-8 rounded-b-2xl shadow-2xl border border-slate-300 font-sans space-y-6 text-xs print:p-0 print:border-none">
              <div className="border-b-2 border-indigo-600 pb-4 flex justify-between items-start">
                <div>
                  <h2 className="text-xl font-black text-indigo-600 tracking-tight">FONEZONE</h2>
                  <p className="text-[10px] font-bold uppercase text-slate-700">MOBILE SERVICE & REPAIR CENTER</p>
                  <p className="text-[10px] text-slate-500">104 Main Market Road, Tech Hub, Surat 45</p>
                  <p className="text-[10px] text-slate-500">Helpline: +91 98765 43210 | Support@fonezone.com</p>
                </div>
                <div className="text-right">
                  <div className="bg-emerald-600 text-white px-3 py-1 font-extrabold text-xs rounded inline-block">
                    TAX INVOICE
                  </div>
                  <div className="text-base font-black text-slate-900 mt-1">#{repair.repair_id}</div>
                  <div className="text-[10px] text-slate-500">Invoice Date: {new Date().toLocaleDateString()}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 bg-slate-50 p-3 rounded border border-slate-200">
                <div>
                  <div className="font-bold text-[10px] uppercase text-slate-400 mb-1">CUSTOMER DETAILS</div>
                  <div className="font-bold">{repair.customer?.full_name}</div>
                  <div>Mobile: {repair.customer?.mobile_number}</div>
                </div>
                <div>
                  <div className="font-bold text-[10px] uppercase text-slate-400 mb-1">DEVICE SPECIFICATION</div>
                  <div className="font-bold">{repair.device?.brand} {repair.device?.model}</div>
                  <div className="font-mono text-[10px]">IMEI: {repair.device?.imei}</div>
                </div>
              </div>

              <table className="w-full text-left border-collapse border border-slate-300">
                <thead>
                  <tr className="bg-slate-100 border-b border-slate-300 text-[10px] font-bold uppercase text-slate-600">
                    <th className="p-2.5">ITEM DESCRIPTION & WORK SCOPE</th>
                    <th className="p-2.5">SELECTED WARRANTY</th>
                    <th className="p-2.5 text-right">AMOUNT (₹)</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200 font-medium">
                  <tr>
                    <td className="p-2.5">
                      <div className="font-bold">{repair.device?.brand} {repair.device?.model} Mobile Repair Service</div>
                      <div className="text-[10px] text-slate-500">Complete device diagnostics and repair work</div>
                    </td>
                    <td className="p-2.5 font-bold text-indigo-600">{warrantyDays} Days Warranty</td>
                    <td className="p-2.5 text-right font-mono font-bold">₹{totalRevenue.toFixed(2)}</td>
                  </tr>
                </tbody>
              </table>

              <div className="flex justify-between items-center bg-emerald-50 p-4 rounded border border-emerald-200">
                <div className="text-[10px] text-slate-600 space-y-1">
                  <div className="font-bold text-emerald-900 flex items-center gap-1">
                    <ShieldCheck className="w-3.5 h-3.5 text-emerald-600" /> FONEZONE Warranty Terms:
                  </div>
                  <div>Includes {warrantyDays}-day warranty on replaced physical hardware components.</div>
                </div>
                <div className="text-right">
                  <div className="text-[10px] font-bold text-slate-500">Total Amount Payable</div>
                  <div className="text-2xl font-black text-emerald-600">₹ {totalRevenue.toFixed(2)}</div>
                  <div className="text-[9px] font-bold text-slate-400 uppercase">(ALL INCLUSIVE)</div>
                </div>
              </div>

              <div className="pt-8 flex justify-between items-center text-[10px] text-slate-700 font-bold">
                <div>
                  <div className="w-44 border-b border-slate-400 mb-1"></div>
                  Customer Signature
                </div>
                <div>
                  <div className="w-44 border-b border-slate-400 mb-1"></div>
                  Authorised FONEZONE Signature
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
