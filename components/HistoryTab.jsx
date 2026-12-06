'use client';
import { useEffect, useState } from 'react';

export default function HistoryTab() {
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/invoices')
      .then((response) => response.json())
      .then((data) => {
        if (!cancelled) setInvoices(Array.isArray(data) ? data : []);
      })
      .catch((error) => console.error(error))
      .finally(() => {
        if (!cancelled) setLoading(false);
      });

    return () => {
      cancelled = true;
    };
  }, []);

  async function del(id) {
    if (!confirm('Delete this invoice?')) return;
    await fetch(`/api/invoices/${id}`, { method: 'DELETE' });
    setInvoices((prev) => prev.filter((i) => i._id !== id));
  }

  function shareWhatsApp(inv) {
    let msg = `*🔒 Ali Locks Invoice*\n`;
    msg += `Invoice: ${inv.invoiceNumber}\n`;
    msg += `Date: ${new Date(inv.date).toLocaleDateString('en-IN')}\n`;
    msg += `Customer: ${inv.customer.name}\n`;
    if (inv.customer.phone) msg += `Phone: ${inv.customer.phone}\n`;
    msg += `\n*Items:*\n`;
    inv.items.forEach((i) => {
      msg += `• ${i.name} × ${i.qty} ${i.unit} — ₹${(i.qty * i.price).toFixed(2)}\n`;
    });
    msg += `\n*Grand Total: ₹${inv.total.toFixed(2)}*\n`;
    msg += `Payment: ${inv.paymentMode}\n\nThank you! 🔒`;
    const enc = encodeURIComponent(msg);
    const phone = (inv.customer.phone || '').replace(/\D/g, '');
    window.open(
      phone ? `https://wa.me/${phone}?text=${enc}` : `https://wa.me/?text=${enc}`,
      '_blank'
    );
  }

  function downloadPDF(inv) {
    if (!window.jspdf) return alert('PDF library not loaded');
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
    doc.text(`Invoice: ${inv.invoiceNumber}`, 14, y);
    doc.text(
      `Date: ${new Date(inv.date).toLocaleDateString('en-IN')}`,
      14,
      y + 5
    );
    doc.text(`Payment: ${inv.paymentMode}`, 14, y + 10);
    y += 16;
    doc.text(`Bill to: ${inv.customer.name}`, 14, y);
    y += 5;
    if (inv.customer.phone) {
      doc.text(`Phone: ${inv.customer.phone}`, 14, y);
      y += 5;
    }
    if (inv.customer.address) {
      doc.text(`Address: ${inv.customer.address}`, 14, y);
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
    inv.items.forEach((i) => {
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
    doc.text(`Grand Total: ₹${inv.total.toFixed(2)}`, 14, y);
    doc.save(`${inv.invoiceNumber}.pdf`);
  }

  if (loading) {
    return <div className="text-center py-12 text-[#6b7a99]">Loading…</div>;
  }

  return (
    <div className="bg-[#101828] border border-[#1e2c47] rounded-2xl p-4">
      <h3 className="text-[13px] font-bold flex items-center gap-2 mb-3.5">
        <i className="fas fa-clock-rotate-left w-6 h-6 rounded-lg bg-[rgba(139,92,246,0.14)] text-[#a78bfa] flex items-center justify-center text-[11px]" />
        Saved invoices
      </h3>
      {invoices.length === 0 ? (
        <div className="text-center py-8 text-xs italic text-[#6b7a99]">
          No saved invoices yet.
        </div>
      ) : (
        <div className="space-y-2.5">
          {invoices.map((inv) => (
            <div
              key={inv._id}
              className="bg-[#16203a] border border-[#1e2c47] rounded-xl p-3.5"
            >
              <div className="flex justify-between items-start mb-2 gap-2">
                <div className="text-[13px] font-extrabold text-[#a78bfa]">
                  {inv.invoiceNumber}
                </div>
                <div className="text-base font-extrabold">
                  ₹{inv.total.toFixed(2)}
                </div>
              </div>
              <div className="flex flex-wrap gap-2.5 text-[11px] text-[#6b7a99] font-semibold mb-2.5">
                <span>
                  <i className="far fa-calendar-alt mr-1" />
                  {new Date(inv.date).toLocaleDateString('en-IN')}
                </span>
                <span>
                  <i className="fas fa-user mr-1" />
                  {inv.customer.name}
                </span>
                <span>
                  <i className="fas fa-credit-card mr-1" />
                  {inv.paymentMode}
                </span>
                <span>
                  <i className="fas fa-box mr-1" />
                  {inv.items.length} items
                </span>
              </div>
              <div className="flex flex-wrap gap-1.5">
                <button
                  className="btn btn-soft flex-1 text-xs min-w-[45%]"
                  onClick={() => downloadPDF(inv)}
                >
                  <i className="fas fa-file-pdf" /> PDF
                </button>
                <button
                  className="btn btn-wa flex-1 text-xs min-w-[45%]"
                  onClick={() => shareWhatsApp(inv)}
                >
                  <i className="fab fa-whatsapp" /> Share
                </button>
                <button
                  className="btn btn-danger flex-1 text-xs min-w-[45%]"
                  onClick={() => del(inv._id)}
                >
                  <i className="fas fa-trash" /> Delete
                </button>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}