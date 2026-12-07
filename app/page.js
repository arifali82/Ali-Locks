'use client';
import { useState } from 'react';
import { useRouter } from 'next/navigation';
import HishabTab from '@/components/HishabTab';
import InvoiceTab from '@/components/InvoiceTab';
import HistoryTab from '@/components/HistoryTab';
import ReportsTab from '@/components/ReportsTab';
import TabBar from '@/components/TabBar';

export default function Page() {
  const [tab, setTab] = useState('stock');
  const [visitedTabs, setVisitedTabs] = useState(['stock']);
  const router = useRouter();

  function changeTab(nextTab) {
    setVisitedTabs((prev) =>
      prev.includes(nextTab) ? prev : [...prev, nextTab]
    );
    setTab(nextTab);
  }

  async function logout() {
    if (!confirm('Log out?')) return;
    await fetch('/api/auth/logout', { method: 'POST' });
    router.push('/login');
    router.refresh();
  }

  return (
    <div className="max-w-[1400px] mx-auto px-3 pb-24 pt-3">
      <header className="flex items-center justify-between mb-3.5 px-1">
        <div className="flex items-center gap-2.5">
          <div className="w-[38px] h-[38px] rounded-xl bg-gradient-to-br from-[#8b5cf6] to-[#ec4899] flex items-center justify-center text-white text-lg shadow-lg">
            <i className="fas fa-lock" />
          </div>
          <div>
            <h1 className="text-[15px] font-extrabold leading-tight">Ali Locks</h1>
            <p className="text-[9px] font-bold tracking-wide text-[#a78bfa] uppercase mt-0.5">
              Hishab Kitab
            </p>
          </div>
        </div>
        <button
          onClick={logout}
          className="text-[11px] font-bold text-[#6b7a99] hover:text-[#fca5a5] px-2.5 py-1.5 rounded-lg border border-[#1e2c47]"
        >
          <i className="fas fa-sign-out-alt mr-1" /> Logout
        </button>
      </header>

      {visitedTabs.includes('stock') && (
        <div hidden={tab !== 'stock'}>
          <HishabTab />
        </div>
      )}
      {visitedTabs.includes('invoice') && (
        <div hidden={tab !== 'invoice'}>
          <InvoiceTab />
        </div>
      )}
      {visitedTabs.includes('reports') && (
        <div hidden={tab !== 'reports'}>
          <ReportsTab />
        </div>
      )}
      {visitedTabs.includes('history') && (
        <div hidden={tab !== 'history'}>
          <HistoryTab />
        </div>
      )}

      <div id="print-area" className="hidden print:block" />
      <TabBar
        active={tab}
        onChange={changeTab}
      />
    </div>
  );
}