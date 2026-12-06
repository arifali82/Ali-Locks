import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Stock from '@/lib/models/Stock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const items = await Stock.find().sort({ createdAt: -1 }).lean();
    return NextResponse.json(items);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();
    const { person, name, unit, given, price } = body;

    if (!person || !name || !given || price == null) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    const item = await Stock.create({
      person,
      name,
      unit: unit || 'set',
      given,
      price,
      remaining: null,
    });

    return NextResponse.json(item);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE() {
  try {
    await connectDB();
    await Stock.deleteMany({});
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}