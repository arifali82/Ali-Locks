import { NextResponse } from 'next/server';
import mongoose from 'mongoose';
import { connectDB } from '@/lib/db';
import Stock from '@/lib/models/Stock';
import Customer from '@/lib/models/Customer';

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
    const { customerId, person, name, unit, given, price } = body;

    if ((!customerId && !person) || !name || !given || price == null) {
      return NextResponse.json({ error: 'Missing fields' }, { status: 400 });
    }

    let customer;
    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        return NextResponse.json({ error: 'Invalid customer' }, { status: 400 });
      }
      customer = await Customer.findById(customerId).lean();
      if (!customer) {
        return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
      }
    }

    const quantity = Number(given);
    const itemPrice = Number(price);
    if (!Number.isFinite(quantity) || quantity < 1 || !Number.isFinite(itemPrice) || itemPrice < 0) {
      return NextResponse.json({ error: 'Invalid quantity or price' }, { status: 400 });
    }

    const item = await Stock.create({
      ...(customer ? { customerId: customer._id } : {}),
      person: customer ? customer.name : person,
      name: name.trim(),
      unit: unit || 'set',
      given: quantity,
      price: itemPrice,
      remaining: null,
    });

    return NextResponse.json(item);
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}

export async function DELETE(req) {
  try {
    await connectDB();
    const customerId = new URL(req.url).searchParams.get('customerId');
    if (customerId) {
      if (!mongoose.isValidObjectId(customerId)) {
        return NextResponse.json({ error: 'Invalid customer' }, { status: 400 });
      }
      const customer = await Customer.findById(customerId).lean();
      if (!customer) {
        return NextResponse.json({ error: 'Customer not found' }, { status: 404 });
      }
      await Stock.deleteMany({
        $or: [
          { customerId: customer._id },
          { customerId: { $exists: false }, person: customer.name },
        ],
      });
    } else {
      await Stock.deleteMany({});
    }
    return NextResponse.json({ ok: true });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}