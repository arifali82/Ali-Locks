import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Invoice from '@/lib/models/Invoice';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const year = new Date().getFullYear();
    const prefix = `AL-${year}-`;
    const last = await Invoice.findOne({
      invoiceNumber: { $regex: `^${prefix}` },
    })
      .sort({ invoiceNumber: -1 })
      .lean();

    const seq = last ? parseInt(last.invoiceNumber.slice(-4), 10) + 1 : 1;

    return NextResponse.json({
      invoiceNumber: `${prefix}${String(seq).padStart(4, '0')}`,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}