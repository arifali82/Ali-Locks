import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Customer from '@/lib/models/Customer';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();
    const customers = await Customer.find().sort({ name: 1 }).lean();
    return NextResponse.json(customers);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function POST(req) {
  try {
    await connectDB();
    const body = await req.json();

    if (!body.name) {
      return NextResponse.json({ error: 'Name required' }, { status: 400 });
    }

    const c = await Customer.create({
      name: body.name,
      phone: body.phone || '',
    });

    return NextResponse.json(c);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}