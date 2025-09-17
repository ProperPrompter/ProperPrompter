
import { jwtVerify, SignJWT } from 'jose';
import prisma from './db.js';
import bcrypt from 'bcryptjs';

const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'dev_secret');

export function parseCookie(header, name) {
  const cookies = header?.split(';').map(s => s.trim()) || [];
  const target = cookies.find(c => c.startsWith(name + '='));
  if (!target) return null;
  return decodeURIComponent(target.split('=').slice(1).join('='));
}

export async function verifyPassword(password, hash) { return bcrypt.compare(password, hash); }
export async function createJWT(user) {
  return await new SignJWT({ sub: String(user.id), username: user.username })
    .setProtectedHeader({ alg: 'HS256' })
    .setIssuedAt()
    .setExpirationTime('7d')
    .sign(secret);
}
export async function verifyJWT(token) {
  try { const { payload } = await jwtVerify(token, secret); return payload; } catch { return null; }
}
export async function getAuthUser(req) {
  const cookieHeader = req.headers.get('cookie') || '';
  const token = parseCookie(cookieHeader, 'auth_token');
  if (!token) return null;
  const payload = await verifyJWT(token);
  if (!payload?.sub) return null;
  const user = await prisma.user.findUnique({ where: { id: Number(payload.sub) }, select: { id: true, username: true, name: true, email: true } });
  return user;
}
