
import prisma from '@/lib/db.js';
import { verifyPassword, createJWT } from '@/lib/auth.js';
export const runtime = 'nodejs';
export async function POST(request) {
  const { username, password } = await request.json();
  if (!username || !password) return new Response(JSON.stringify({ error: 'Missing credentials' }), { status: 400 });
  const user = await prisma.user.findUnique({ where: { username } });
  if (!user) return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
  const ok = await verifyPassword(password, user.passwordHash);
  if (!ok) return new Response(JSON.stringify({ error: 'Invalid credentials' }), { status: 401 });
  const token = await createJWT(user);
  const cookie = [`auth_token=${encodeURIComponent(token)}`, 'Path=/', 'HttpOnly', 'SameSite=Lax', `Max-Age=${60*60*24*7}`];
  if (process.env.NODE_ENV === 'production') cookie.push('Secure');
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Set-Cookie': cookie.join('; ') } });
}
