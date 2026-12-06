import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Invoice from '@/lib/models/Invoice';
import Counter from '@/lib/models/Counter';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

async function nextInvoiceNumber() {
  const year = new Date().getFullYear();
  const key = `invoice-${year}`;
  const doc = await Counter.findByIdAndUpdate(
    key,
    { $inc: { seq: 1 } },
    { new: true, upsert: true, setDefaultsOnInsert: true }
  );
  return `AL-${year}-${String(doc.seq).padStart(4, '0')}`;
}

export async function GET() {
  try {
    await connectDB();
    const invoices = await Invoice.find().sort({ date: -1 }).lean();
    return NextResponse.json(invoices);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.items || !body.items.length) {
      return NextResponse.json({ error: 'No items' }, { status: 400 });
    }

    const invoiceNumber = await nextInvoiceNumber();
    const total = body.items.reduce((s, i) => s + i.qty * i.price, 0);
    const totalQty = body.items.reduce((s, i) => s + i.qty, 0);

    const inv = await Invoice.create({
      invoiceNumber,
      customer: body.customer || { name: 'Walk-in Customer' },
      paymentMode: body.paymentMode || 'Cash',
      items: body.items,
      total,
      totalQty,
    });

    return NextResponse.json(inv);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}