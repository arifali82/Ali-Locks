import { NextResponse } from 'next/server';
import { connectDB } from '@/lib/db';
import Invoice from '@/lib/models/Invoice';
import Stock from '@/lib/models/Stock';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    await connectDB();

    const now = new Date();
    const startOfDay = new Date(now.getFullYear(), now.getMonth(), now.getDate());
    const startOfWeek = new Date(startOfDay);
    startOfWeek.setDate(startOfWeek.getDate() - 6);
    const startOfMonth = new Date(now.getFullYear(), now.getMonth(), 1);

    const [all, today, week, month, stocks] = await Promise.all([
      Invoice.find().lean(),
      Invoice.find({ date: { $gte: startOfDay } }).lean(),
      Invoice.find({ date: { $gte: startOfWeek } }).lean(),
      Invoice.find({ date: { $gte: startOfMonth } }).lean(),
      Stock.find().lean(),
    ]);

    const sum = (arr) => arr.reduce((s, i) => s + i.total, 0);

    const itemMap = {};
    all.forEach((inv) =>
      inv.items.forEach((it) => {
        if (!itemMap[it.name]) itemMap[it.name] = { qty: 0, revenue: 0 };
        itemMap[it.name].qty += it.qty;
        itemMap[it.name].revenue += it.qty * it.price;
      })
    );
    const topItems = Object.entries(itemMap)
      .map(([name, d]) => ({ name, ...d }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 8);

    const custMap = {};
    all.forEach((inv) => {
      const n = inv.customer?.name || 'Walk-in';
      if (!custMap[n]) custMap[n] = { revenue: 0, invoices: 0 };
      custMap[n].revenue += inv.total;
      custMap[n].invoices += 1;
    });
    const topCustomers = Object.entries(custMap)
      .map(([name, d]) => ({ name, ...d }))
      .sort((a, b) => b.revenue - a.revenue)
      .slice(0, 5);

    const payMap = {};
    all.forEach((inv) => {
      payMap[inv.paymentMode] = (payMap[inv.paymentMode] || 0) + inv.total;
    });
    const payments = Object.entries(payMap).map(([mode, total]) => ({
      mode,
      total,
    }));

    const remainItems = stocks.filter(
      (s) => s.remaining != null && s.remaining > 0
    );
    const remainValue = remainItems.reduce(
      (s, i) => s + i.remaining * i.price,
      0
    );

    return NextResponse.json({
      totals: {
        allRevenue: sum(all),
        allInvoices: all.length,
        todayRevenue: sum(today),
        todayInvoices: today.length,
        weekRevenue: sum(week),
        weekInvoices: week.length,
        monthRevenue: sum(month),
        monthInvoices: month.length,
        remainItems: remainItems.length,
        remainValue,
      },
      topItems,
      topCustomers,
      payments,
    });
  } catch (e) {
    return NextResponse.json({ error: e.message }, { status: 500 });
  }
}