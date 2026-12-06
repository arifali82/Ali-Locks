'use client';
import { useEffect, useState } from 'react';

const ITEM_UNITS = {
  'Aligarh Locks': 'set',
  'China Locks': 'set',
  Torch: 'pcs',
  Socks: 'dozen',
};
const ITEMS = ['Aligarh Locks', 'China Locks', 'Torch', 'Socks', 'Other'];

export default function HishabTab({ onBillSold }) {
  const [customers, setCustomers] = useState([]);
  const [stock, setStock] = useState([]);
  const [search, setSearch] = useState('');
  const [loading, setLoading] = useState(true);

  const [cName, setCName] = useState('');
  const [cPhone, setCPhone] = useState('');
  const [personId, setPersonId] = useState('');
  const [itemName, setItemName] = useState('');
  const [itemUnit, setItemUnit] = useState('set');
  const [given, setGiven] = useState('');
  const [price, setPrice] = useState('');

  useEffect(() => {
    let cancelled = false;
    Promise.all([
      fetch('/api/customers').then((r) => r.json()),
      fetch('/api/stock').then((r) => r.json()),
    ])
      .then(([customerData, stockData]) => {
        if (cancelled) return;
        setCustomers(Array.isArray(customerData) ? customerData : []);
        setStock(Array.isArray(stockData) ? stockData : []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  function changeItemName(value) {
    setItemName(value);
    if (ITEM_UNITS[value.trim()]) setItemUnit(ITEM_UNITS[value.trim()]);
  }

  async function addCustomer() {
    if (!cName.trim()) return alert('Enter customer name');
    const res = await fetch('/api/customers', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ name: cName.trim(), phone: cPhone.trim() }),
    });
    if (res.ok) {
      const c = await res.json();
      setCustomers((prev) => [...prev, c]);
      setPersonId(c._id);
      setCName('');
      setCPhone('');
      alert(`Customer "${c.name}" added.`);
    } else {
      alert('Failed to add customer');
    }
  }

  async function addStock() {
    const person = customers.find((c) => c._id === personId);
    if (!person) return alert('Select a customer');
    if (!itemName.trim()) return alert('Enter item name');
    if (!given || Number(given) < 1) return alert('Enter valid qty');
    if (price === '' || Number(price) < 0) return alert('Enter valid price');

    const res = await fetch('/api/stock', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        person: person.name,
        name: itemName.trim(),
        unit: itemUnit,
        given: Number(given),
        price: Number(price),
      }),
    });
    if (res.ok) {
      const s = await res.json();
      setStock((prev) => [s, ...prev]);
      setItemName('');
      setGiven('');
      setPrice('');
    } else {
      alert('Failed to add stock');
    }
  }

  async function updateRemaining(id, raw) {
    const val = raw === '' ? null : Number(raw);
    const res = await fetch(`/api/stock/${id}`, {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ remaining: val }),
    });
    if (res.ok) {
      const updated = await res.json();
      setStock((prev) => prev.map((s) => (s._id === id ? updated : s)));
    }
  }

  async function deleteStock(id) {
    if (!confirm('Delete this entry?')) return;
    await fetch(`/api/stock/${id}`, { method: 'DELETE' });
    setStock((prev) => prev.filter((s) => s._id !== id));
  }

  async function resetAll() {
    if (!confirm('Clear all stock entries?')) return;
    await fetch('/api/stock', { method: 'DELETE' });
    setStock([]);
  }

  function billSold() {
    const soldItems = stock.filter((s) => {
      const sold = s.remaining == null ? 0 : Math.max(0, s.given - s.remaining);
      return sold > 0;
    });
    if (!soldItems.length)
      return alert('No sold items to bill. Enter remaining quantities first.');

    const first = soldItems[0];
    const seedItems = soldItems.map((s) => ({
      name: s.name,
      unit: s.unit,
      qty: Math.max(0, s.given - s.remaining),
      price: s.price,
    }));

    onBillSold({
      customer: { name: first.person, phone: '', address: '' },
      items: seedItems,
    });
  }

  const filtered = stock.filter(
    (s) =>
      !search ||
      s.person.toLowerCase().includes(search.toLowerCase()) ||
      s.name.toLowerCase().includes(search.toLowerCase())
  );

  const totalGiven = stock.reduce((a, s) => a + s.given, 0);
  const totalRemaining = stock.reduce((a, s) => a + (s.remaining ?? 0), 0);
  const totalSold = stock.reduce((a, s) => {
    const sold = s.remaining == null ? 0 : Math.max(0, s.given - s.remaining);
    return a + sold;
  }, 0);
  const soldValue = stock.reduce((a, s) => {
    const sold = s.remaining == null ? 0 : Math.max(0, s.given - s.remaining);
    return a + sold * s.price;
  }, 0);

  const remainItems = stock.filter((s) => s.remaining != null && s.remaining > 0);

  if (loading) {
    return <div className="text-center py-12 text-[#6b7a99] text-sm">Loading…</div>;
  }

  return (
    <div>
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5 mb-3.5">
        {[
          { label: 'Given', val: totalGiven, icon: 'fa-hand-holding', color: 'from-[#7c3aed] to-[#a78bfa]' },
          { label: 'Remaining', val: totalRemaining, icon: 'fa-cubes', color: 'from-[#d97706] to-[#fbbf24]' },
          { label: 'Sold', val: totalSold, icon: 'fa-check-double', color: 'from-[#059669] to-[#34d399]' },
          { label: 'Sold Value', val: '₹' + soldValue.toFixed(0), icon: 'fa-indian-rupee-sign', color: 'from-[#db2777] to-[#f472b6]' },
        ].map((s, i) => (
          <div key={i} className="bg-[#16203a] border border-[#1e2c47] rounded-xl p-3 flex items-center gap-2.5">
            <div className={`w-[34px] h-[34px] rounded-[10px] bg-gradient-to-br ${s.color} flex items-center justify-center text-white text-sm`}>
              <i className={`fas ${s.icon}`} />
            </div>
            <div>
              <div className="text-[9px] font-bold uppercase tracking-wide text-[#6b7a99]">{s.label}</div>
              <div className="text-lg font-extrabold">{s.val}</div>
            </div>
          </div>
        ))}
      </div>

      <div className="bg-gradient-to-br from-[rgba(245,158,11,0.12)] to-[rgba(139,92,246,0.08)] border-[1.5px] border-[rgba(245,158,11,0.3)] rounded-2xl p-3.5 mb-3.5">
        <div className="flex items-center justify-between mb-2.5">
          <h4 className="text-xs font-extrabold text-[#f59e0b] flex items-center gap-1.5">
            <i className="fas fa-exclamation-triangle" /> Remaining Items
          </h4>
          <span className="bg-[rgba(245,158,11,0.2)] text-[#f59e0b] px-2.5 py-0.5 rounded-lg text-[10px] font-extrabold">
            {remainItems.length} item{remainItems.length === 1 ? '' : 's'}
          </span>
        </div>
        <div className="flex flex-wrap gap-1.5">
          {remainItems.length === 0 ? (
            <div className="text-[11px] text-[#6b7a99] italic">No unsold items yet.</div>
          ) : (
            remainItems.map((r) => (
              <div key={r._id} className="bg-black/25 border border-[rgba(245,158,11,0.25)] px-2.5 py-1.5 rounded-[10px] text-[11.5px] font-semibold flex items-center gap-1">
                <span className="text-[#b6c2d9]">{r.name} ({r.person})</span>
                <span className="bg-[#f59e0b] text-black px-2 rounded font-extrabold">{r.remaining} {r.unit}</span>
              </div>
            ))
          )}
        </div>
      </div>

      <div className="lg:grid lg:grid-cols-2 lg:gap-5">
        <div>
          <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 mb-3.5">
            <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
              <i className="fas fa-user-plus w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
              Step 1 · Add Customer
            </h3>
            <div className="mb-2.5">
              <label className="field-label">Customer name</label>
              <input className="field-input" value={cName} onChange={(e) => setCName(e.target.value)} placeholder="e.g. Ramesh" />
            </div>
            <div className="mb-2.5">
              <label className="field-label">Phone (optional)</label>
              <input className="field-input" value={cPhone} onChange={(e) => setCPhone(e.target.value)} placeholder="+91 98765 43210" />
            </div>
            <button className="btn btn-primary w-full" onClick={addCustomer}>
              <i className="fas fa-user-plus" /> Add Customer
            </button>
          </div>

          <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 mb-3.5">
            <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
              <i className="fas fa-truck-fast w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
              Step 2 · Give Items
            </h3>
            <div className="mb-2.5">
              <label className="field-label">Select customer</label>
              <select className="field-input" value={personId} onChange={(e) => setPersonId(e.target.value)}>
                <option value="">— Select customer —</option>
                {customers.map((c) => (
                  <option key={c._id} value={c._id}>
                    {c.name}{c.phone ? ` · ${c.phone}` : ''}
                  </option>
                ))}
              </select>
            </div>
            <div className="mb-2.5">
              <label className="field-label">Item name</label>
              <input className="field-input" value={itemName} onChange={(e) => changeItemName(e.target.value)} placeholder="Tap a chip or type item name" />
              <div className="flex flex-wrap gap-1.5 mt-2">
                {ITEMS.map((it) => (
                  <button key={it} className="chip" onClick={() => changeItemName(it)}>{it}</button>
                ))}
              </div>
            </div>
            <div className="grid grid-cols-3 gap-2.5 mb-2.5">
              <div>
                <label className="field-label">Unit</label>
                <select className="field-input" value={itemUnit} onChange={(e) => setItemUnit(e.target.value)}>
                  <option value="set">set</option>
                  <option value="pcs">pcs</option>
                  <option value="dozen">dozen</option>
                </select>
              </div>
              <div>
                <label className="field-label">Given Qty</label>
                <input className="field-input" type="number" min="1" value={given} onChange={(e) => setGiven(e.target.value)} placeholder="0" />
              </div>
              <div>
                <label className="field-label">Price (₹)</label>
                <input className="field-input" type="number" min="0" value={price} onChange={(e) => setPrice(e.target.value)} placeholder="0.00" />
              </div>
            </div>
            <button className="btn btn-primary w-full" onClick={addStock}>
              <i className="fas fa-plus" /> Give to Customer
            </button>
          </div>
        </div>

        <div>
          <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 mb-3.5">
            <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
              <i className="fas fa-warehouse w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
              Step 3 · Ledger
            </h3>
            <div className="relative mb-3">
              <i className="fas fa-search absolute left-3.5 top-1/2 -translate-y-1/2 text-[#6b7a99] text-xs" />
              <input className="field-input pl-10" placeholder="Search by customer or item…" value={search} onChange={(e) => setSearch(e.target.value)} />
            </div>

            <div className="space-y-2.5 max-h-[520px] overflow-y-auto">
              {filtered.length === 0 ? (
                <div className="text-center py-8 text-xs italic text-[#6b7a99]">
                  {stock.length === 0 ? 'No entries yet.' : 'No entries match your search.'}
                </div>
              ) : (
                filtered.map((item) => {
                  const entered = item.remaining != null;
                  const sold = entered ? Math.max(0, item.given - item.remaining) : 0;
                  return (
                    <div key={item._id} className="bg-[#16203a] border border-[#1e2c47] rounded-xl p-3">
                      <div className="flex justify-between items-start mb-2">
                        <div className="flex-1 min-w-0">
                          <div className="text-[11px] font-bold text-[#a78bfa] mb-0.5">
                            <i className="fas fa-user mr-1" />
                            {item.person}
                          </div>
                          <div className="text-sm font-extrabold">{item.name}</div>
                          <div className="text-[10px] text-[#6b7a99] mt-0.5">Unit: {item.unit}</div>
                        </div>
                        <button
                          className="w-[30px] h-[30px] rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] text-[#fca5a5] text-xs"
                          onClick={() => deleteStock(item._id)}
                        >
                          <i className="fas fa-trash-alt" />
                        </button>
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        <div className="bg-[#0d1628] border border-[#1e2c47] rounded-lg p-2 text-center">
                          <div className="text-[9px] font-bold uppercase text-[#6b7a99] mb-1">Given</div>
                          <div className="text-[15px] font-extrabold text-[#a78bfa]">{item.given}</div>
                        </div>
                        <div className="bg-black border-[1.5px] border-[#f59e0b] rounded-lg p-1.5 text-center">
                          <div className="text-[9px] font-bold uppercase text-[#f59e0b] mb-0.5">Remaining</div>
                          <input
                            type="number"
                            className="w-full bg-black border-none text-[#f59e0b] text-center text-base font-extrabold outline-none p-0.5"
                            value={item.remaining ?? ''}
                            placeholder="—"
                            min="0"
                            max={item.given}
                            onChange={(e) => {
                              const val = e.target.value;
                              setStock((prev) =>
                                prev.map((s) =>
                                  s._id === item._id
                                    ? { ...s, remaining: val === '' ? null : Number(val) }
                                    : s
                                )
                              );
                            }}
                            onBlur={(e) => updateRemaining(item._id, e.target.value)}
                          />
                        </div>
                        <div className="bg-[#0d1628] border border-[#1e2c47] rounded-lg p-2 text-center">
                          <div className="text-[9px] font-bold uppercase text-[#6b7a99] mb-1">Sold</div>
                          <div className={`text-[15px] font-extrabold ${entered ? 'text-[#10b981]' : 'text-[#6b7a99]'}`}>
                            {entered ? sold : '—'}
                          </div>
                        </div>
                      </div>
                      <div className="flex justify-between items-center mt-2 pt-2 border-t border-[#16203a] text-[11px]">
                        <span className="text-[#6b7a99] font-semibold">
                          ₹{item.price.toFixed(2)} / {item.unit}
                        </span>
                        <span className="text-[#a78bfa] font-extrabold">
                          ₹{(entered ? sold * item.price : 0).toFixed(2)}
                        </span>
                      </div>
                    </div>
                  );
                })
              )}
            </div>

            <div className="flex gap-2 mt-3.5">
              <button className="btn btn-soft flex-1 text-xs" onClick={resetAll}>
                <i className="fas fa-trash" /> Clear All
              </button>
            </div>
            <button className="btn btn-wa w-full mt-2" onClick={billSold}>
              <i className="fas fa-file-invoice" /> Bill Sold Items
            </button>
          </div>

          <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4">
            <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
              <i className="fas fa-cube w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
              Unsold Items
            </h3>
            {remainItems.length === 0 ? (
              <div className="text-center py-8 text-xs italic text-[#6b7a99]">No unsold stock.</div>
            ) : (
              <div className="space-y-2">
                {remainItems.map((r) => (
                  <div key={r._id} className="bg-[#16203a] border border-[rgba(245,158,11,0.25)] border-l-[3px] border-l-[#f59e0b] rounded-lg px-3 py-2.5 flex justify-between items-center gap-2">
                    <div>
                      <div className="text-[10px] font-bold text-[#f59e0b]">{r.person}</div>
                      <div className="text-[13px] font-bold">{r.name} · {r.unit}</div>
                    </div>
                    <span className="bg-[#f59e0b] text-black px-2.5 py-1 rounded-lg text-[13px] font-extrabold whitespace-nowrap">
                      {r.remaining} left
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}