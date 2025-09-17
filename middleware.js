
import { NextResponse } from 'next/server';
import { jwtVerify } from 'jose';
const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev_secret');

export async function middleware(req) {
  const { pathname } = req.nextUrl;
  if (pathname.startsWith('/admin')) {
    const token = req.cookies.get('auth_token')?.value;
    if (!token) return NextResponse.redirect(new URL('/login', req.url));
    try { await jwtVerify(token, secret); return NextResponse.next(); }
    catch { return NextResponse.redirect(new URL('/login', req.url)); }
  }
  return NextResponse.next();
}

export const config = { matcher: ['/admin/:path*'] };
