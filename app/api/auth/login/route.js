import { NextResponse } from 'next/server';

export const runtime = 'nodejs';
export const dynamic = 'force-dynamic';

export async function POST(req) {
  try {
    const { password } = await req.json();
    const expected = process.env.SHOP_PASSWORD;

    if (!expected) {
      return NextResponse.json(
        { error: 'SHOP_PASSWORD not configured' },
        { status: 500 }
      );
    }

    if (!password || password !== expected) {
      return NextResponse.json({ error: 'Wrong password' }, { status: 401 });
    }

    const token = Buffer.from(expected).toString('base64');
    const res = NextResponse.json({ ok: true });

    res.cookies.set('ali_auth', token, {
      httpOnly: true,
      sameSite: 'lax',
      secure: process.env.NODE_ENV === 'production',
      maxAge: 60 * 60 * 24 * 30,
      path: '/',
    });

    return res;
  } catch (e) {
    return NextResponse.json({ error: 'Server error' }, { status: 500 });
  }
}