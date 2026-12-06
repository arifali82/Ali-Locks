'use client';
export default function TabBar({ active, onChange }) {
  const tabs = [
    { id: 'stock', label: 'Hishab', icon: 'fa-book' },
    { id: 'invoice', label: 'Invoice', icon: 'fa-file-invoice' },
    { id: 'reports', label: 'Reports', icon: 'fa-chart-line' },
    { id: 'history', label: 'History', icon: 'fa-clock-rotate-left' },
  ];
  return (
    <nav className="fixed bottom-0 left-0 right-0 max-w-[1400px] mx-auto bg-[rgba(10,15,30,0.95)] backdrop-blur-xl border-t border-[#1e2c47] flex justify-center px-1.5 pt-2 pb-[calc(8px+env(safe-area-inset-bottom))] z-50 rounded-t-2xl">
      {tabs.map((t) => (
        <button
          key={t.id}
          onClick={() => onChange(t.id)}
          className={`flex-1 max-w-[160px] flex flex-col items-center gap-1 py-1.5 rounded-xl transition text-[9.5px] font-bold ${
            active === t.id
              ? 'text-[#a78bfa] bg-[rgba(139,92,246,0.12)]'
              : 'text-[#6b7a99]'
          }`}
        >
          <i className={`fas ${t.icon} text-[17px]`} />
          <span>{t.label}</span>
        </button>
      ))}
    </nav>
  );
}