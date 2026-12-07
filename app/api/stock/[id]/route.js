import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Stock from '@/lib/models/Stock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const body = await req.json();

    if (body.remaining !== undefined) {
      const item = await Stock.findById(id);
      if (!item) {
        return NextResponse.json({ error: 'Stock item not found' }, { status: 404 });
      }
      const remaining =
        body.remaining === null ? null : Number(body.remaining);
      if (
        remaining !== null &&
        (!Number.isFinite(remaining) || remaining < 0 || remaining > item.given)
      ) {
        return NextResponse.json(
          { error: 'Remaining quantity must be between 0 and the given quantity' },
          { status: 400 }
        );
      }
      item.remaining = remaining;
      await item.save();
      return NextResponse.json(item);
    }

    return NextResponse.json({ error: 'No update' }, { status: 400 });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(_req, { params }) {
  try {
    await connectDB();
    const { id } = await params;
    const item = await Stock.findByIdAndDelete(id);
    if (!item) {
      return NextResponse.json({ error: 'Stock item not found' }, { status: 404 });
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}