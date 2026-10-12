'use client';

import React, { useState } from 'react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { foneZoneStore } from '../../../lib/supabase/store';
import { Technician } from '../../../lib/types/database';
import {
  Wrench,
  UserPlus,
  Key,
  ShieldCheck,
  ShieldOff,
  Trash2,
  Edit,
  X,
  CheckCircle2,
  Lock,
} from 'lucide-react';

export default function AdminTechniciansManagementPage() {
  const technicians = foneZoneStore.getTechnicians();
  const repairs = foneZoneStore.getRepairs();

  // Create Modal state
  const [showModal, setShowModal] = useState(false);
  const [editingTech, setEditingTech] = useState<Technician | null>(null);

  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [phone, setPhone] = useState('');
  const [specialization, setSpecialization] = useState('Hardware & Display Repair');

  const openCreateModal = () => {
    setEditingTech(null);
    setFullName('');
    setEmail('');
    setPassword('tech123');
    setPhone('');
    setSpecialization('Hardware & Display Repair');
    setShowModal(true);
  };

  const openEditModal = (tech: Technician) => {
    setEditingTech(tech);
    setFullName(tech.full_name);
    setEmail(tech.email);
    setPassword(tech.password || 'tech123');
    setPhone(tech.phone);
    setSpecialization(tech.specialization);
    setShowModal(true);
  };

  const handleSaveTechnician = (e: React.FormEvent) => {
    e.preventDefault();
    if (!fullName || !email) return;

    if (editingTech) {
      foneZoneStore.updateTechnician(editingTech.id, {
        full_name: fullName,
        email,
        password,
        phone,
        specialization,
      });
    } else {
      foneZoneStore.createTechnician({
        full_name: fullName,
        email,
        password,
        phone,
        specialization,
      });
    }

    setShowModal(false);
  };

  const handleToggleStatus = (id: string) => {
    foneZoneStore.toggleTechnicianAccountStatus(id);
  };

  const handleDeleteTech = (id: string, name: string) => {
    if (confirm(`Are you sure you want to delete technician account for ${name}?`)) {
      foneZoneStore.deleteTechnician(id);
    }
  };

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        {/* Top Header matching reference screenshot media_1788870557668.png */}
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Wrench className="w-6 h-6 text-indigo-600" /> Technician Management
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Admin control: Add technicians, edit login IDs & passwords, enable/disable or delete accounts
            </p>
          </div>

          <button
            onClick={openCreateModal}
            className="py-2.5 px-5 rounded-full bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs shadow-md shadow-indigo-600/30 flex items-center gap-2 transition-all self-start sm:self-auto"
          >
            <UserPlus className="w-4 h-4" /> Create Technician
          </button>
        </div>

        {/* Technician Management Table matching reference screenshot media_1788870557668.png */}
        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">TECHNICIAN NAME</th>
                  <th className="py-3.5 px-4">LOGIN ID (EMAIL) & PASSWORD</th>
                  <th className="py-3.5 px-4">ACCOUNT STATUS</th>
                  <th className="py-3.5 px-4">ASSIGNED JOBS</th>
                  <th className="py-3.5 px-4">SERVICE REVENUE</th>
                  <th className="py-3.5 px-4">TOTAL GENERATED</th>
                  <th className="py-3.5 px-4 text-right">ADMIN ACTIONS</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {technicians.map((t) => {
                  const assignedJobsCount = repairs.filter((r) => r.technician_id === t.id).length;
                  const isEnabled = t.account_status !== 'DISABLED';

                  return (
                    <tr key={t.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="py-3.5 px-4">
                        <div className="font-bold text-slate-900 dark:text-white uppercase">{t.full_name}</div>
                        <div className="text-[11px] text-slate-400">{t.specialization}</div>
                      </td>

                      <td className="py-3.5 px-4">
                        <div className="font-semibold text-slate-800 dark:text-slate-200">{t.email}</div>
                        <div className="text-[10px] text-slate-400 font-mono flex items-center gap-1 mt-0.5">
                          <Key className="w-3 h-3 text-slate-400" /> Pwd: {t.password || 'tech123'}
                        </div>
                      </td>

                      <td className="py-3.5 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-[10px] font-extrabold ${
                            isEnabled
                              ? 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300 border border-emerald-200'
                              : 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300 border border-rose-200'
                          }`}
                        >
                          {isEnabled ? 'ENABLED' : 'DISABLED'}
                        </span>
                      </td>

                      <td className="py-3.5 px-4 font-bold text-indigo-600 dark:text-indigo-400">
                        {assignedJobsCount} Active Jobs
                      </td>

                      <td className="py-3.5 px-4 font-mono font-semibold">
                        ₹{(t.service_revenue || 200.0).toFixed(2)}
                      </td>

                      <td className="py-3.5 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        ₹{(t.total_generated || 2200.0).toFixed(2)}
                      </td>

                      <td className="py-3.5 px-4 text-right">
                        <div className="flex items-center justify-end gap-1.5">
                          <button
                            onClick={() => openEditModal(t)}
                            className="px-2.5 py-1 rounded-lg bg-indigo-50 hover:bg-indigo-100 text-indigo-700 dark:bg-indigo-950 dark:hover:bg-indigo-900 dark:text-indigo-300 font-bold text-[11px] flex items-center gap-1 transition-colors"
                          >
                            <Edit className="w-3 h-3" /> Edit Credentials
                          </button>

                          <button
                            onClick={() => handleToggleStatus(t.id)}
                            className={`px-2.5 py-1 rounded-lg font-bold text-[11px] flex items-center gap-1 transition-colors ${
                              isEnabled
                                ? 'bg-amber-50 hover:bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300'
                                : 'bg-emerald-50 hover:bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                            }`}
                          >
                            {isEnabled ? <ShieldOff className="w-3 h-3" /> : <ShieldCheck className="w-3 h-3" />}
                            {isEnabled ? 'Disable' : 'Enable'}
                          </button>

                          <button
                            onClick={() => handleDeleteTech(t.id, t.full_name)}
                            className="px-2 py-1 rounded-lg bg-rose-50 hover:bg-rose-100 text-rose-600 dark:bg-rose-950 dark:hover:bg-rose-900 dark:text-rose-300 font-bold text-[11px] flex items-center gap-1 transition-colors"
                          >
                            <Trash2 className="w-3 h-3" /> Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>

        {/* CREATE / EDIT TECHNICIAN MODAL */}
        {showModal && (
          <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-4">
            <div className="bg-white dark:bg-slate-950 w-full max-w-md rounded-3xl p-6 border border-slate-200 dark:border-slate-800 shadow-2xl space-y-4">
              <div className="flex items-center justify-between border-b border-slate-100 dark:border-slate-800 pb-3">
                <h3 className="text-lg font-bold text-slate-900 dark:text-white flex items-center gap-2">
                  <Wrench className="w-5 h-5 text-indigo-600" />
                  {editingTech ? 'Edit Technician Credentials' : 'Create New Technician Account'}
                </h3>
                <button
                  onClick={() => setShowModal(false)}
                  className="p-1.5 text-slate-400 hover:text-slate-700 dark:hover:text-white rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              <form onSubmit={handleSaveTechnician} className="space-y-4 text-xs">
                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Technician Full Name *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="e.g. Rajesh Kumar"
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Login Email / Username *
                  </label>
                  <input
                    type="email"
                    required
                    placeholder="tech@fonezone.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Password *
                  </label>
                  <input
                    type="text"
                    required
                    placeholder="Set login password"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs font-mono focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="text"
                    placeholder="10-digit mobile number"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <div>
                  <label className="block font-semibold text-slate-700 dark:text-slate-300 mb-1">
                    Specialization
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Apple Board Specialist"
                    value={specialization}
                    onChange={(e) => setSpecialization(e.target.value)}
                    className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 dark:border-slate-800 bg-slate-50 dark:bg-slate-900 text-xs focus:outline-none"
                  />
                </div>

                <div className="pt-2 flex gap-2">
                  <button
                    type="submit"
                    className="flex-1 py-2.5 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white font-bold text-xs transition-colors"
                  >
                    {editingTech ? 'Save Changes' : 'Create Technician Account'}
                  </button>
                  <button
                    type="button"
                    onClick={() => setShowModal(false)}
                    className="py-2.5 px-4 rounded-xl border border-slate-200 dark:border-slate-800 font-semibold text-xs"
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </div>
        )}
      </main>

      <Footer />
    </div>
  );
}
