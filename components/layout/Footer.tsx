'use client';

import React from 'react';

export function Footer() {
  return (
    <footer className="mt-auto border-t border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-950 py-6 transition-colors duration-200">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 flex items-center justify-center text-center text-xs text-slate-500 dark:text-slate-400">
        <div>
          © 2026 <strong className="font-semibold text-slate-700 dark:text-slate-200">FONEZONE Mobile Service Center</strong>. High Performance Mobile Repair Management System.
        </div>
      </div>
    </footer>
  );
}
