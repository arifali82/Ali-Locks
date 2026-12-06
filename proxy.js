import { NextResponse } from 'next/server';

export function proxy(req) {
  const { pathname } = req.nextUrl;

  // Skip auth-check for public paths
  if (
    pathname.startsWith('/api/auth') ||
    pathname.startsWith('/_next') ||
    pathname.startsWith('/favicon') ||
    pathname.startsWith('/api/public')
  ) {
    return NextResponse.next();
  }

  const expected = process.env.SHOP_PASSWORD
    ? Buffer.from(process.env.SHOP_PASSWORD).toString('base64')
    : '';

  const authed = req.cookies.get('ali_auth')?.value === expected;
  const isLoginPage = pathname === '/login';

  if (!authed && !isLoginPage) {
    return NextResponse.redirect(new URL('/login', req.url));
  }

  if (authed && isLoginPage) {
    return NextResponse.redirect(new URL('/', req.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: ['/((?!_next/static|_next/image|favicon.ico).*)'],
};