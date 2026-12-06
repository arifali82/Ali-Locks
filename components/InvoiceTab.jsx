'use client';
import { useEffect, useState } from 'react';

const ITEM_UNITS = {
  'Aligarh Locks': 'set',
  'China Locks': 'set',
  Torch: 'pcs',
  Socks: 'dozen',
};
const ITEMS = ['Aligarh Locks', 'China Locks', 'Torch', 'Socks', 'Other'];

export default function InvoiceTab({ seed }) {
  const [invoiceNumber, setInvoiceNumber] = useState('');
  const [date, setDate] = useState('');
  const [customer, setCustomer] = useState(
    () => seed?.customer || { name: '', phone: '', address: '' }
  );
  const [paymentMode, setPaymentMode] = useState('Cash');
  const [items, setItems] = useState(() => seed?.items || []);
  const [iName, setIName] = useState('');
  const [iUnit, setIUnit] = useState('set');
  const [iQty, setIQty] = useState('');
  const [iPrice, setIPrice] = useState('');

  useEffect(() => {
    let cancelled = false;

    async function initialize() {
      const currentDate = new Date().toLocaleDateString('en-IN', {
        day: '2-digit',
        month: 'long',
        year: 'numeric',
      });
      let nextInvoiceNumber = `AL-${new Date().getFullYear()}-0001`;

      try {
        const response = await fetch('/api/invoices/next-number');
        if (!response.ok) {
          throw new Error(`Request failed with status ${response.status}`);
        }
        const result = await response.json();
        if (result.invoiceNumber) nextInvoiceNumber = result.invoiceNumber;
      } catch (error) {
        console.error('Failed to load the next invoice number:', error);
      }

      if (!cancelled) {
        setDate(currentDate);
        setInvoiceNumber(nextInvoiceNumber);
      }
    }

    void initialize();
    return () => {
      cancelled = true;
    };
  }, []);

  function changeItemName(value) {
    setIName(value);
    if (ITEM_UNITS[value.trim()]) setIUnit(ITEM_UNITS[value.trim()]);
  }

  function addItem() {
    if (!iName.trim()) return alert('Enter item name');
    const qty = parseInt(iQty, 10);
    const price = parseFloat(iPrice);
    if (isNaN(qty) || qty < 1) return alert('Enter valid qty');
    if (isNaN(price) || price < 0) return alert('Enter valid price');
    setItems((prev) => [...prev, { name: iName.trim(), unit: iUnit, qty, price }]);
    setIName('');
    setIQty('');
    setIPrice('');
  }

  function removeItem(idx) {
    setItems((prev) => prev.filter((_, i) => i !== idx));
  }

  const totalQty = items.reduce((a, i) => a + i.qty, 0);
  const subtotal = items.reduce((a, i) => a + i.qty * i.price, 0);

  function shareWhatsApp() {
    if (!items.length) return alert('No items to share');
    let msg = `*🔒 Ali Locks Invoice*\n`;
    msg += `Invoice: ${invoiceNumber}\n`;
    msg += `Date: ${date}\n`;
    msg += `Customer: ${customer.name || 'Walk-in Customer'}\n`;
    if (customer.phone) msg += `Phone: ${customer.phone}\n`;
    msg += `\n*Items:*\n`;
    items.forEach((i) => {
      msg += `• ${i.name} × ${i.qty} ${i.unit} — ₹${(i.qty * i.price).toFixed(2)}\n`;
    });
    msg += `\n*Grand Total: ₹${subtotal.toFixed(2)}*\n`;
    msg += `Payment: ${paymentMode}\n\nThank you! 🔒`;
    const enc = encodeURIComponent(msg);
    const phone = (customer.phone || '').replace(/\D/g, '');
    window.open(
      phone ? `https://wa.me/${phone}?text=${enc}` : `https://wa.me/?text=${enc}`,
      '_blank'
    );
  }

  function downloadPDF() {
    if (!items.length) return alert('No items');
    if (!window.jspdf) return alert('PDF library not loaded — refresh page');
    const { jsPDF } = window.jspdf;
    const doc = new jsPDF();
    let y = 20;
    doc.setFontSize(18);
    doc.setFont(undefined, 'bold');
    doc.text('Ali Locks', 14, y);
    doc.setFontSize(9);
    doc.setFont(undefined, 'normal');
    doc.text('Locks · Torches · Socks', 14, y + 5);
    y += 14;
    doc.setFontSize(10);
    doc.text(`Invoice: ${invoiceNumber}`, 14, y);
    doc.text(`Date: ${date}`, 14, y + 5);
    doc.text(`Payment: ${paymentMode}`, 14, y + 10);
    y += 16;
    doc.text(`Bill to: ${customer.name || 'Walk-in Customer'}`, 14, y);
    y += 5;
    if (customer.phone) {
      doc.text(`Phone: ${customer.phone}`, 14, y);
      y += 5;
    }
    if (customer.address) {
      doc.text(`Address: ${customer.address}`, 14, y);
      y += 5;
    }
    y += 4;
    const colX = [14, 90, 110, 140, 170];
    doc.setFont(undefined, 'bold');
    doc.text('Item', colX[0], y);
    doc.text('Unit', colX[1], y);
    doc.text('Qty', colX[2], y);
    doc.text('Price', colX[3], y);
    doc.text('Total', colX[4], y);
    doc.setFont(undefined, 'normal');
    y += 6;
    items.forEach((i) => {
      if (y > 270) {
        doc.addPage();
        y = 20;
      }
      doc.text(String(i.name).slice(0, 30), colX[0], y);
      doc.text(i.unit, colX[1], y);
      doc.text(String(i.qty), colX[2], y);
      doc.text(`₹${i.price.toFixed(2)}`, colX[3], y);
      doc.text(`₹${(i.qty * i.price).toFixed(2)}`, colX[4], y);
      y += 6;
    });
    y += 4;
    doc.line(14, y, 196, y);
    y += 6;
    doc.setFont(undefined, 'bold');
    doc.setFontSize(12);
    doc.text(`Grand Total: ₹${subtotal.toFixed(2)}`, 14, y);
    doc.setFontSize(8);
    doc.setFont(undefined, 'normal');
    doc.text('Thank you for shopping at Ali Locks!', 14, 285);
    doc.save(`${invoiceNumber}.pdf`);
  }

  async function saveToHistory() {
    if (!items.length) return alert('No items to save');
    const res = await fetch('/api/invoices', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ customer, paymentMode, items }),
    });
    if (res.ok) {
      const saved = await res.json();
      alert(`Invoice ${saved.invoiceNumber} saved to history.`);
      setItems([]);
      setCustomer({ name: '', phone: '', address: '' });
      const nr = await fetch('/api/invoices/next-number').then((r) => r.json());
      setInvoiceNumber(nr.invoiceNumber);
    } else {
      alert('Failed to save');
    }
  }

  return (
    <div className="lg:grid lg:grid-cols-2 lg:gap-5">
      <div>
        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 mb-3.5">
          <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
            <i className="fas fa-user w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
            Customer details
          </h3>
          <div className="mb-2.5">
            <label className="field-label">Customer name</label>
            <input className="field-input" value={customer.name} onChange={(e) => setCustomer({ ...customer, name: e.target.value })} placeholder="Customer name" />
          </div>
          <div className="grid grid-cols-2 gap-2.5 mb-2.5">
            <div>
              <label className="field-label">Mobile no.</label>
              <input className="field-input" value={customer.phone} onChange={(e) => setCustomer({ ...customer, phone: e.target.value })} placeholder="+91 98765 43210" />
            </div>
            <div>
              <label className="field-label">Payment mode</label>
              <select className="field-input" value={paymentMode} onChange={(e) => setPaymentMode(e.target.value)}>
                <option>Cash</option>
                <option>UPI</option>
                <option>Card</option>
                <option>Credit</option>
              </select>
            </div>
          </div>
          <div className="mb-2.5">
            <label className="field-label">Address (optional)</label>
            <input className="field-input" value={customer.address} onChange={(e) => setCustomer({ ...customer, address: e.target.value })} placeholder="Street, city" />
          </div>
          <div className="grid grid-cols-2 gap-2.5">
            <div>
              <label className="field-label">Invoice number</label>
              <input className="field-input" value={invoiceNumber} readOnly style={{ opacity: 0.75 }} />
            </div>
            <div>
              <label className="field-label">Date</label>
              <input className="field-input" value={date} readOnly style={{ opacity: 0.75 }} />
            </div>
          </div>
        </div>

        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4 mb-3.5">
          <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
            <i className="fas fa-plus-circle w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
            Add item
          </h3>
          <div className="mb-2.5">
            <label className="field-label">Item name</label>
            <input className="field-input" value={iName} onChange={(e) => changeItemName(e.target.value)} placeholder="Tap a chip or type item name" />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {ITEMS.map((it) => (
                <button key={it} className="chip" onClick={() => changeItemName(it)}>{it}</button>
              ))}
            </div>
          </div>
          <div className="grid grid-cols-3 gap-2.5 mb-2.5">
            <div>
              <label className="field-label">Unit</label>
              <select className="field-input" value={iUnit} onChange={(e) => setIUnit(e.target.value)}>
                <option value="set">set</option>
                <option value="pcs">pcs</option>
                <option value="dozen">dozen</option>
              </select>
            </div>
            <div>
              <label className="field-label">Qty</label>
              <input className="field-input" type="number" min="1" value={iQty} onChange={(e) => setIQty(e.target.value)} placeholder="0" />
            </div>
            <div>
              <label className="field-label">Price (₹)</label>
              <input className="field-input" type="number" min="0" value={iPrice} onChange={(e) => setIPrice(e.target.value)} placeholder="0.00" />
            </div>
          </div>
          <button className="btn btn-primary w-full" onClick={addItem}>
            <i className="fas fa-plus" /> Add Item
          </button>
        </div>
      </div>

      <div>
        <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4">
          <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
            <i className="fas fa-list-check w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
            Invoice items
            <span className="ml-auto text-[10px] text-[#6b7a99]">
              {items.length} item{items.length === 1 ? '' : 's'}
            </span>
          </h3>

          {items.length === 0 ? (
            <div className="text-center py-8 bg-[#0d1628] border border-dashed border-[#1e2c47] rounded-xl text-[#6b7a99] text-xs">
              <i className="fas fa-receipt text-3xl text-[#a78bfa] opacity-50 mb-2 block" />
              No items yet.
              <br />
              Add items manually or bill sold items from Hishab.
            </div>
          ) : (
            <div className="space-y-1.5">
              {items.map((it, idx) => (
                <div key={idx} className="flex items-center gap-2.5 bg-[#0d1628] border border-[#1e2c47] rounded-lg p-2.5">
                  <div className="flex-1 min-w-0">
                    <div className="text-[13px] font-bold break-words">{it.name}</div>
                    <div className="text-[10px] text-[#6b7a99] font-semibold mt-0.5">
                      {it.unit} · ₹{it.price.toFixed(2)} each
                    </div>
                  </div>
                  <span className="bg-[#8b5cf6] text-white px-2 py-0.5 rounded-lg text-xs font-extrabold whitespace-nowrap">
                    × {it.qty}
                  </span>
                  <span className="text-[13px] font-extrabold text-[#a78bfa] whitespace-nowrap min-w-[60px] text-right">
                    ₹{(it.qty * it.price).toFixed(2)}
                  </span>
                  <button
                    className="w-7 h-7 rounded-lg bg-[rgba(239,68,68,0.1)] border border-[rgba(239,68,68,0.25)] text-[#fca5a5] text-[11px]"
                    onClick={() => removeItem(idx)}
                  >
                    <i className="fas fa-times" />
                  </button>
                </div>
              ))}
            </div>
          )}

          <div className="bg-gradient-to-br from-[#16203a] to-[#141c30] border border-[#1e2c47] rounded-xl p-3.5 mt-3.5">
            <div className="flex justify-between text-xs text-[#b6c2d9] py-1">
              <span>Total quantity</span>
              <span className="font-extrabold text-white">{totalQty}</span>
            </div>
            <div className="flex justify-between text-xs text-[#b6c2d9] py-1">
              <span>Subtotal</span>
              <span className="font-extrabold text-white">₹{subtotal.toFixed(2)}</span>
            </div>
            <div className="flex justify-between border-t-[1.5px] border-[#1e2c47] mt-2 pt-2.5 text-sm font-extrabold">
              <span>Grand total</span>
              <span className="bg-gradient-to-r from-[#8b5cf6] to-[#ec4899] bg-clip-text text-transparent text-xl">
                ₹{subtotal.toFixed(2)}
              </span>
            </div>
          </div>

          <div className="flex flex-wrap gap-2 mt-3.5">
            <button className="btn btn-soft flex-1 text-xs" onClick={() => setItems([])}>
              <i className="fas fa-trash" /> Clear
            </button>
            <button className="btn btn-soft flex-1 text-xs" onClick={downloadPDF}>
              <i className="fas fa-file-pdf" /> PDF
            </button>
            <button className="btn btn-soft flex-1 text-xs" onClick={() => window.print()}>
              <i className="fas fa-print" /> Print
            </button>
            <button className="btn btn-wa flex-1 text-xs" onClick={shareWhatsApp}>
              <i className="fab fa-whatsapp" /> Share
            </button>
            <button className="btn btn-primary w-full text-xs" onClick={saveToHistory}>
              <i className="fas fa-save" /> Save to History
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}