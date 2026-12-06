import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Stock from '@/lib/models/Stock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function PATCH(req, { params }) {
  try {
    await connectDB();
    const { id } = params;
    const body = await req.json();

    if (body.remaining !== undefined) {
      const update = {
        remaining: body.remaining === null ? null : Number(body.remaining),
      };
      const item = await Stock.findByIdAndUpdate(id, update, {
        new: true,
      }).lean();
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
    await Stock.findByIdAndDelete(params.id);
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}