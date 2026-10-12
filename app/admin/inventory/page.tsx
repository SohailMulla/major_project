'use client';

import React from 'react';
import { Navbar } from '../../../components/layout/Navbar';
import { Footer } from '../../../components/layout/Footer';
import { foneZoneStore } from '../../../lib/supabase/store';
import { Package, AlertCircle, Plus, Tag } from 'lucide-react';

export default function AdminInventoryPage() {
  const inventory = foneZoneStore.getInventory();

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 dark:bg-slate-900 text-slate-900 dark:text-slate-100 transition-colors duration-200">
      <Navbar />

      <main className="flex-1 max-w-7xl mx-auto w-full px-4 sm:px-6 lg:px-8 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-extrabold text-slate-900 dark:text-white flex items-center gap-2">
              <Package className="w-6 h-6 text-indigo-600" /> Spare Parts & Inventory Catalog
            </h1>
            <p className="text-xs text-slate-500 font-medium">
              Monitor stock levels, component selling prices, compatible devices, and supplier info
            </p>
          </div>
        </div>

        <div className="bg-white dark:bg-slate-950 rounded-2xl border border-slate-200 dark:border-slate-800 shadow-xs overflow-hidden">
          <div className="overflow-x-auto">
            <table className="w-full text-left text-xs">
              <thead className="bg-slate-50 dark:bg-slate-900 border-b border-slate-200 dark:border-slate-800 text-slate-400 font-bold uppercase tracking-wider">
                <tr>
                  <th className="py-3.5 px-4">Part #</th>
                  <th className="py-3.5 px-4">Part Name</th>
                  <th className="py-3.5 px-4">Brand</th>
                  <th className="py-3.5 px-4">Compatible Models</th>
                  <th className="py-3.5 px-4">Stock Quantity</th>
                  <th className="py-3.5 px-4">Cost Price</th>
                  <th className="py-3.5 px-4">Selling Price</th>
                  <th className="py-3.5 px-4">Supplier</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100 dark:divide-slate-800 text-slate-700 dark:text-slate-300 font-medium">
                {inventory.map((item) => {
                  const isLow = item.quantity <= item.min_stock;

                  return (
                    <tr key={item.id} className="hover:bg-slate-50/50 dark:hover:bg-slate-900/50 transition-colors">
                      <td className="py-3 px-4 font-mono font-bold text-indigo-600 dark:text-indigo-400">
                        {item.part_number}
                      </td>
                      <td className="py-3 px-4 font-bold text-slate-900 dark:text-white">
                        {item.part_name}
                      </td>
                      <td className="py-3 px-4 uppercase font-semibold text-slate-500">
                        {item.brand}
                      </td>
                      <td className="py-3 px-4 text-slate-500">
                        {item.compatible_devices}
                      </td>
                      <td className="py-3 px-4">
                        <span
                          className={`px-2.5 py-1 rounded-full text-xs font-bold ${
                            isLow
                              ? 'bg-rose-100 text-rose-800 dark:bg-rose-950 dark:text-rose-300'
                              : 'bg-emerald-100 text-emerald-800 dark:bg-emerald-950 dark:text-emerald-300'
                          }`}
                        >
                          {item.quantity} Units {isLow && '(Low Stock)'}
                        </span>
                      </td>
                      <td className="py-3 px-4 font-mono">₹{item.cost_price.toFixed(2)}</td>
                      <td className="py-3 px-4 font-mono font-bold text-slate-900 dark:text-white">
                        ₹{item.selling_price.toFixed(2)}
                      </td>
                      <td className="py-3 px-4 text-slate-400 text-[11px]">{item.supplier}</td>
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
