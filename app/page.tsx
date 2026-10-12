'use client';

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import { Navbar } from '../components/layout/Navbar';
import { Footer } from '../components/layout/Footer';
import { foneZoneStore } from '../lib/supabase/store';
import { useRealtimeRepairs } from '../hooks/use-realtime-repair';
import {
  Smartphone,
  Search,
  CheckCircle2,
  FileText,
  ShieldCheck,
  ArrowRight,
  Clock,
  Wrench,
  AlertCircle,
  Tag,
  Star,
  Zap,
  ChevronDown,
} from 'lucide-react';

export default function PublicHomePage() {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<'request' | 'track'>('request');

  // Form State
  const [customerName, setCustomerName] = useState('');
  const [mobileNumber, setMobileNumber] = useState('');
  const [email, setEmail] = useState('');
  const [imei, setImei] = useState('');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [problemCategory, setProblemCategory] = useState<'HARDWARE' | 'SOFTWARE'>('HARDWARE');
  const [partQualityPreference, setPartQualityPreference] = useState<'ORIGINAL' | 'AFTER_MARKET_COPY'>('ORIGINAL');
  const [selectedComponent, setSelectedComponent] = useState('display');
  const [problemDescription, setProblemDescription] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Track State
  const [searchQuery, setSearchQuery] = useState('');
  const { repairs } = useRealtimeRepairs(searchQuery);

  // Dynamic Price Matrix based on Brand & Quality
  const getHardwareComponentPricing = () => {
    const brandLower = brand.trim().toLowerCase();

    if (partQualityPreference === 'ORIGINAL') {
      if (brandLower.includes('apple') || brandLower.includes('iphone')) {
        return [
          { id: 'display', label: 'Original OLED Display & Touch Assembly', price: 6500 },
          { id: 'battery', label: 'Original Battery Replacement (100% Health)', price: 2800 },
          { id: 'back_panel', label: 'Original Back Panel / Rear Glass', price: 2200 },
          { id: 'housing', label: 'Original Full Body Frame & Chassis', price: 3500 },
          { id: 'camera', label: 'Original Main Camera Module', price: 4200 },
          { id: 'charging', label: 'Original Charging Port & Sub-Board', price: 850 },
          { id: 'other', label: 'Other Hardware Component (Inspection Required)', price: 1500 },
        ];
      }
      if (brandLower.includes('samsung')) {
        return [
          { id: 'display', label: 'Original Super AMOLED Display Assembly', price: 4800 },
          { id: 'battery', label: 'Original Battery 5000mAh', price: 1800 },
          { id: 'back_panel', label: 'Original Back Cover / Glass', price: 1100 },
          { id: 'housing', label: 'Original Middle Frame & Housing', price: 1800 },
          { id: 'camera', label: 'Original Camera Module', price: 3200 },
          { id: 'charging', label: 'Original Type-C Charging Port', price: 650 },
          { id: 'other', label: 'Other Hardware Component (Inspection Required)', price: 1200 },
        ];
      }
      // General Android (OnePlus, Xiaomi, Vivo, Oppo, Realme, Nothing)
      return [
        { id: 'display', label: 'Original FHD+ / AMOLED Display Assembly', price: 2800 },
        { id: 'battery', label: 'Original Battery Replacement', price: 1400 },
        { id: 'back_panel', label: 'Original Rear Glass / Back Panel', price: 850 },
        { id: 'housing', label: 'Original Middle Frame', price: 1200 },
        { id: 'camera', label: 'Original Camera Module', price: 1800 },
        { id: 'charging', label: 'Original Charging Sub-Board', price: 550 },
        { id: 'other', label: 'Other Hardware Component (Inspection Required)', price: 1000 },
      ];
    }

    // AFTER_MARKET_COPY
    if (brandLower.includes('apple') || brandLower.includes('iphone')) {
      return [
        { id: 'display', label: 'After-Market Compatible Incell Display', price: 2200 },
        { id: 'battery', label: 'After-Market Grade-A High Capacity Battery', price: 950 },
        { id: 'back_panel', label: 'After-Market Back Glass Replacement', price: 650 },
        { id: 'housing', label: 'After-Market Housing Frame', price: 1200 },
        { id: 'camera', label: 'After-Market Camera Lens & Module', price: 1400 },
        { id: 'charging', label: 'After-Market Charging Port', price: 450 },
        { id: 'other', label: 'Other Copy Hardware Component', price: 800 },
      ];
    }

    return [
      { id: 'display', label: 'After-Market Compatible LCD / Touch Assembly', price: 1200 },
      { id: 'battery', label: 'After-Market High Capacity Battery', price: 750 },
      { id: 'back_panel', label: 'After-Market Polycarbonate Back Panel', price: 450 },
      { id: 'housing', label: 'After-Market Body Housing', price: 750 },
      { id: 'camera', label: 'After-Market Camera Lens', price: 850 },
      { id: 'charging', label: 'After-Market Charging Sub-Board', price: 350 },
      { id: 'other', label: 'Other Copy Hardware Component', price: 600 },
    ];
  };

  const currentPricingList = getHardwareComponentPricing();
  const selectedComponentObj = currentPricingList.find((c) => c.id === selectedComponent) || currentPricingList[0];

  const getFinalEstimatedPrice = () => {
    if (problemCategory === 'SOFTWARE') return 300;
    return selectedComponentObj?.price || 1200;
  };

  const handleSubmitRequest = (e: React.FormEvent) => {
    e.preventDefault();
    if (!customerName || !mobileNumber || !brand || !model || !problemDescription) {
      alert('Please fill in all mandatory fields (*)');
      return;
    }
    setIsSubmitting(true);
    setTimeout(() => {
      const created = foneZoneStore.createRepairRequest({
        customerName,
        mobileNumber,
        email,
        brand,
        model,
        imei: imei || '865432109876543',
        problemCategory,
        partQualityPreference: problemCategory === 'HARDWARE' ? partQualityPreference : undefined,
        selectedHardwareComponent: problemCategory === 'HARDWARE' ? selectedComponentObj.label : undefined,
        estimatedPartPrice: getFinalEstimatedPrice(),
        problemDescription,
      });
      setIsSubmitting(false);
      router.push(`/track/${created.repair_id}`);
    }, 400);
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-5xl mx-auto w-full px-4 py-8">
        {/* Banner Title */}
        <div className="text-center mb-8">
          <h1 className="text-3xl sm:text-4xl font-extrabold tracking-tight text-indigo-600 dark:text-indigo-400 flex items-center justify-center gap-2">
            <Smartphone className="w-8 h-8" /> FONEZONE Mobile Service Portal
          </h1>
          <p className="mt-2 text-sm text-slate-600 dark:text-slate-400 font-medium">
            Book your mobile repair service request or track live repair status online
          </p>
        </div>

        {/* Dual Tab Control */}
        <div className="bg-white dark:bg-slate-950 p-1.5 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm flex items-center justify-between gap-2 max-w-2xl mx-auto mb-8">
          <button
            onClick={() => setActiveTab('request')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'request'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <FileText className="w-4 h-4" /> 1. Fill Service Request Form
          </button>
          <button
            onClick={() => setActiveTab('track')}
            className={`flex-1 py-3 px-4 rounded-xl text-sm font-bold flex items-center justify-center gap-2 transition-all ${
              activeTab === 'track'
                ? 'bg-indigo-600 text-white shadow-md shadow-indigo-600/30'
                : 'text-slate-600 dark:text-slate-400 hover:text-slate-900 dark:hover:text-white hover:bg-slate-100 dark:hover:bg-slate-900'
            }`}
          >
            <Search className="w-4 h-4" /> 2. Track Repair Status
          </button>
        </div>

        {/* TAB 1: SERVICE REQUEST FORM */}
        {activeTab === 'request' && (
          <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6 sm:p-8 max-w-3xl mx-auto">
            <div className="flex items-center gap-3 border-b border-slate-100 dark:border-slate-800 pb-4 mb-6">
              <div className="w-10 h-10 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 font-bold">
                ⊕
              </div>
              <div>
                <h2 className="text-xl font-bold text-slate-900 dark:text-white">
                  Book Mobile Service Request
                </h2>
                <p className="text-xs text-slate-500">
                  Fill out the form below. Once submitted, you will be redirected to the live tracking page.
                </p>
              </div>
            </div>

            <form onSubmit={handleSubmitRequest} className="space-y-6">
              {/* 1. CUSTOMER INFORMATION */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  1. CUSTOMER INFORMATION
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Customer Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Vikas Patel"
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Number (Exactly 10 Digits) *
                    </label>
                    <input
                      type="tel"
                      required
                      maxLength={10}
                      placeholder="10-digit mobile number"
                      value={mobileNumber}
                      onChange={(e) => setMobileNumber(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* 2. MOBILE DEVICE DETAILS */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  2. MOBILE DEVICE DETAILS
                </h3>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      IMEI / Serial (Exactly 15 Digits) *
                    </label>
                    <input
                      type="text"
                      maxLength={15}
                      placeholder="15-digit IMEI"
                      value={imei}
                      onChange={(e) => setImei(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Brand *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Samsung, Apple, Xiaomi"
                      value={brand}
                      onChange={(e) => setBrand(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>

                  <div>
                    <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                      Mobile Model *
                    </label>
                    <input
                      type="text"
                      required
                      placeholder="e.g. Galaxy S21, iPhone 13"
                      value={model}
                      onChange={(e) => setModel(e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                    />
                  </div>
                </div>
              </div>

              {/* 3. PROBLEM CATEGORY & VERIFICATION */}
              <div>
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-400 mb-3">
                  3. PROBLEM CATEGORY & VERIFICATION
                </h3>
                <div className="flex items-center gap-6 mb-4">
                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={problemCategory === 'HARDWARE'}
                      onChange={() => setProblemCategory('HARDWARE')}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    Hardware Issue (Display, Battery, Glass)
                  </label>

                  <label className="flex items-center gap-2 text-sm font-medium text-slate-700 dark:text-slate-300 cursor-pointer">
                    <input
                      type="radio"
                      name="category"
                      checked={problemCategory === 'SOFTWARE'}
                      onChange={() => setProblemCategory('SOFTWARE')}
                      className="w-4 h-4 text-indigo-600 focus:ring-indigo-500"
                    />
                    Software Issue (OS Bootloop, Pattern Unlock)
                  </label>
                </div>

                {/* HARDWARE QUALITY RADIO & DROPDOWN MENU */}
                {problemCategory === 'HARDWARE' && (
                  <div className="p-5 rounded-2xl bg-indigo-50/70 dark:bg-indigo-950/40 border border-indigo-200 dark:border-indigo-800 mb-4 space-y-4">
                    <div className="text-xs font-bold text-indigo-900 dark:text-indigo-300 uppercase tracking-wider flex items-center gap-1.5">
                      <Tag className="w-4 h-4 text-indigo-600" /> Choose Replacement Part Quality
                    </div>

                    {/* Radio Buttons for Original vs Copy (WITHOUT hardcoded price display) */}
                    <div className="flex flex-col sm:flex-row gap-4 border-b border-indigo-100 dark:border-indigo-900 pb-3">
                      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                        <input
                          type="radio"
                          name="partQuality"
                          checked={partQualityPreference === 'ORIGINAL'}
                          onChange={() => setPartQualityPreference('ORIGINAL')}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <Star className="w-3.5 h-3.5 text-indigo-600 fill-indigo-600" />
                        Original OEM Parts (100% Genuine Quality)
                      </label>

                      <label className="flex items-center gap-2 text-xs font-bold text-slate-800 dark:text-slate-200 cursor-pointer">
                        <input
                          type="radio"
                          name="partQuality"
                          checked={partQualityPreference === 'AFTER_MARKET_COPY'}
                          onChange={() => setPartQualityPreference('AFTER_MARKET_COPY')}
                          className="w-4 h-4 text-indigo-600"
                        />
                        <Zap className="w-3.5 h-3.5 text-amber-500" />
                        After-Market Copy Parts (Budget Compatible)
                      </label>
                    </div>

                    {/* DROPDOWN MENU for Component Selection & Prices */}
                    <div>
                      <label className="block text-xs font-bold text-slate-700 dark:text-slate-300 mb-1.5">
                        Select Hardware Component & Estimated Cost {brand ? `for ${brand}` : ''}:
                      </label>
                      <select
                        value={selectedComponent}
                        onChange={(e) => setSelectedComponent(e.target.value)}
                        className="w-full px-4 py-3 rounded-xl border border-indigo-200 dark:border-indigo-800 bg-white dark:bg-slate-900 text-xs font-bold text-slate-800 dark:text-slate-200 focus:outline-none focus:ring-2 focus:ring-indigo-500 shadow-sm"
                      >
                        {currentPricingList.map((comp) => (
                          <option key={comp.id} value={comp.id}>
                            {comp.label} — ₹ {comp.price.toLocaleString()}
                          </option>
                        ))}
                      </select>

                      <div className="mt-2.5 p-3 rounded-xl bg-white dark:bg-slate-900 border border-indigo-100 dark:border-indigo-900 flex items-center justify-between">
                        <span className="text-xs font-bold text-slate-600 dark:text-slate-400">
                          Selected Component Estimated Cost:
                        </span>
                        <span className="text-base font-black text-emerald-600">
                          ₹ {selectedComponentObj?.price.toLocaleString()}
                        </span>
                      </div>
                    </div>
                  </div>
                )}

                <div>
                  <label className="block text-xs font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Problem Description
                  </label>
                  <textarea
                    rows={3}
                    required
                    placeholder="Fault remarks (e.g. Touchscreen glass cracked after drop)"
                    value={problemDescription}
                    onChange={(e) => setProblemDescription(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-lg border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                  />
                </div>
              </div>

              {/* Terms Box */}
              <div className="p-4 rounded-xl bg-slate-50 dark:bg-slate-900 border border-slate-200 dark:border-slate-800 text-xs text-slate-600 dark:text-slate-400 space-y-1.5">
                <div className="font-bold text-slate-900 dark:text-white flex items-center gap-1.5">
                  <ShieldCheck className="w-4 h-4 text-indigo-600" /> Terms & Service Conditions
                </div>
                <ul className="list-disc pl-4 space-y-1 text-[11px]">
                  <li>Customers are strongly advised to back up personal phone data, photos, and contacts prior to submitting the device. FONEZONE is not responsible for data loss during repair.</li>
                  <li>Devices must be collected within 30 days of completion notification. Uncollected devices past 60 days are subject to storage charges.</li>
                  <li>Physical damage, water exposure, or pre-existing motherboard weakness discovered during diagnosis will be reported before proceeding with repair.</li>
                </ul>
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="w-full py-3.5 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 active:bg-indigo-800 text-white font-bold text-sm shadow-md shadow-indigo-600/30 transition-all flex items-center justify-center gap-2"
              >
                {isSubmitting ? 'Submitting Service Request...' : `Submit Service Request (Est. ₹${getFinalEstimatedPrice().toLocaleString()}) & Redirect to Tracking`}
                <ArrowRight className="w-4 h-4" />
              </button>
            </form>
          </div>
        )}

        {/* TAB 2: TRACK REPAIR STATUS */}
        {activeTab === 'track' && (
          <div className="space-y-6 max-w-3xl mx-auto">
            <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-sm p-6">
              <h2 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2 mb-4">
                <Search className="w-5 h-5 text-indigo-600" /> Track Repair Status
              </h2>

              <div className="flex flex-col sm:flex-row gap-3">
                <input
                  type="text"
                  placeholder="Enter Ticket Number (e.g. FZ-2026-2267) or Registered Mobile Number..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="flex-1 px-4 py-3 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-sm focus:outline-none focus:ring-2 focus:ring-indigo-500"
                />
                <button
                  type="button"
                  className="py-3 px-6 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-sm shadow-sm transition-colors"
                >
                  Track Status
                </button>
              </div>
            </div>

            {/* Privacy protected results */}
            {searchQuery.trim().length < 3 ? (
              <div className="bg-white dark:bg-slate-950 p-8 rounded-2xl border border-slate-200 dark:border-slate-800 text-center space-y-3">
                <div className="w-12 h-12 rounded-full bg-indigo-50 dark:bg-indigo-950 flex items-center justify-center text-indigo-600 dark:text-indigo-400 mx-auto">
                  <ShieldCheck className="w-6 h-6" />
                </div>
                <h3 className="text-base font-bold text-slate-900 dark:text-white">Customer Privacy Protection</h3>
                <p className="text-xs text-slate-500 max-w-md mx-auto">
                  To protect customer privacy, repair details are strictly confidential. Enter your specific Ticket Number (e.g. <strong className="text-indigo-600">FZ-2026-2267</strong>) or registered mobile number above to view your repair progress.
                </p>
              </div>
            ) : (
              <div className="space-y-4">
                {repairs.length === 0 ? (
                  <div className="text-center py-12 bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800">
                    <AlertCircle className="w-10 h-10 text-amber-500 mx-auto mb-2" />
                    <p className="text-slate-700 dark:text-slate-300 font-bold">
                      No repair ticket found matching "{searchQuery}"
                    </p>
                  </div>
                ) : (
                  repairs.map((repair) => (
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
                        className="py-2 px-4 rounded-lg bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs flex items-center gap-1.5 transition-colors self-end sm:self-auto"
                      >
                        View Live Tracker <ArrowRight className="w-3.5 h-3.5" />
                      </button>
                    </div>
                  ))
                )}
              </div>
            )}
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
