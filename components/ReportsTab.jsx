'use client';
import { useEffect, useState } from 'react';

export default function ReportsTab() {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetch('/api/reports')
      .then((r) => r.json())
      .then((d) => {
        if (!d.error) {
          setData(d);
        }
        setLoading(false);
      })
      .catch(() => setLoading(false));
  }, []);

  if (loading) {
    return (
      <div className="text-center py-12 text-[#6b7a99]">Loading dashboard…</div>
    );
  }

  if (!data || !data.totals) {
    return (
      <div className="text-center py-12 text-[#6b7a99]">Failed to load</div>
    );
  }

  const { totals, topItems, topCustomers, payments } = data;

  const cards = [
    { label: 'Today', value: `₹${totals.todayRevenue.toFixed(0)}`, sub: `${totals.todayInvoices} invoices`, icon: 'fa-calendar-day', color: 'from-[#7c3aed] to-[#a78bfa]' },
    { label: 'This week', value: `₹${totals.weekRevenue.toFixed(0)}`, sub: `${totals.weekInvoices} invoices`, icon: 'fa-calendar-week', color: 'from-[#db2777] to-[#f472b6]' },
    { label: 'This month', value: `₹${totals.monthRevenue.toFixed(0)}`, sub: `${totals.monthInvoices} invoices`, icon: 'fa-calendar', color: 'from-[#059669] to-[#34d399]' },
    { label: 'All time', value: `₹${totals.allRevenue.toFixed(0)}`, sub: `${totals.allInvoices} invoices`, icon: 'fa-infinity', color: 'from-[#d97706] to-[#fbbf24]' },
  ];

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
        {cards.map((c, i) => (
          <div
            key={i}
            className="bg-[#16203a] border border-[#1e2c47] rounded-xl p-3 flex items-center gap-2.5"
          >
            <div
              className={`w-[34px] h-[34px] rounded-[10px] bg-gradient-to-br ${c.color} flex items-center justify-center text-white text-sm flex-shrink-0`}
            >
              <i className={`fas ${c.icon}`} />
            </div>
            <div className="min-w-0">
              <div className="text-[9px] font-bold uppercase tracking-wide text-[#6b7a99]">
                {c.label}
              </div>
              <div className="text-base font-extrabold whitespace-nowrap">
                {c.value}
              </div>
              <div className="text-[9px] text-[#6b7a99] font-semibold">
                {c.sub}
              </div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-[rgba(245,158,11,0.12)] to-[rgba(139,92,246,0.08)] border-[1.5px] border-[rgba(245,158,11,0.3)] rounded-2xl p-3.5 mb-3.5">
        <div className="flex items-center justify-between">
          <div>
            <div className="text-[10px] font-bold uppercase text-[#f59e0b]">
              Stock value remaining
            </div>
            <div className="text-2xl font-extrabold text-white">
              ₹{totals.remainValue.toFixed(0)}
            </div>
          </div>
          <div className="text-right">
            <div className="text-[10px] font-bold uppercase text-[#f59e0b]">
              Unsold items
            </div>
            <div className="text-xl font-extrabold text-[#f59e0b]">
              {totals.remainItems}
            </div>
          </div>
        </div>
      </div>

      <div className="grid sm:grid-cols-2 gap-3.5">
        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4">
          <h3 className="text-[13px] font-bold mb-3 flex items-center gap-2">
            <i className="fas fa-crown text-[#fbbf24]" /> Top selling items
          </h3>
          {topItems.length === 0 ? (
            <div className="text-center py-6 text-xs italic text-[#6b7a99]">
              No sales yet
            </div>
          ) : (
            <div className="space-y-2">
              {topItems.map((it, i) => {
                const max = topItems[0].revenue;
                const pct = (it.revenue / max) * 100;
                return (
                  <div key={i}>
                    <div className="flex justify-between text-xs font-bold mb-1">
                      <span className="truncate">{it.name}</span>
                      <span className="text-[#a78bfa] whitespace-nowrap ml-2">
                        ₹{it.revenue.toFixed(0)}
                      </span>
                    </div>
                    <div className="h-1.5 bg-[#0d1628] rounded-full overflow-hidden">
                      <div
                        className="h-full bg-gradient-to-r from-[#8b5cf6] to-[#ec4899]"
                        style={{ width: `${pct}%` }}
                      />
                    </div>
                    <div className="text-[10px] text-[#6b7a99] mt-0.5">
                      {it.qty} units sold
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>

        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4">
          <h3 className="text-[13px] font-bold mb-3 flex items-center gap-2">
            <i className="fas fa-users text-[#34d399]" /> Top customers
          </h3>
          {topCustomers.length === 0 ? (
            <div className="text-center py-6 text-xs italic text-[#6b7a99]">
              No customers yet
            </div>
          ) : (
            <div className="space-y-2">
              {topCustomers.map((c, i) => (
                <div
                  key={i}
                  className="flex justify-between items-center bg-[#16203a] rounded-lg px-3 py-2"
                >
                  <div className="min-w-0">
                    <div className="text-xs font-bold truncate">{c.name}</div>
                    <div className="text-[10px] text-[#6b7a99]">
                      {c.invoices} invoice{c.invoices === 1 ? '' : 's'}
                    </div>
                  </div>
                  <div className="text-sm font-extrabold text-[#a78bfa] whitespace-nowrap ml-2">
                    ₹{c.revenue.toFixed(0)}
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>

        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 sm:col-span-2">
          <h3 className="text-[13px] font-bold mb-3 flex items-center gap-2">
            <i className="fas fa-credit-card text-[#22d3ee]" /> Payment mode breakdown
          </h3>
          {payments.length === 0 ? (
            <div className="text-center py-6 text-xs italic text-[#6b7a99]">
              No payments yet
            </div>
          ) : (
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
              {payments.map((p, i) => {
                const total = payments.reduce((s, x) => s + x.total, 0);
                const pct = (p.total / total) * 100;
                return (
                  <div key={i} className="bg-[#16203a] rounded-lg p-3">
                    <div className="text-[10px] font-bold uppercase text-[#6b7a99]">
                      {p.mode}
                    </div>
                    <div className="text-base font-extrabold text-white">
                      ₹{p.total.toFixed(0)}
                    </div>
                    <div className="text-[10px] text-[#a78bfa] font-bold">
                      {pct.toFixed(0)}%
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}