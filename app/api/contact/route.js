
import prisma from '@/lib/db.js';
export const runtime = 'nodejs';
export async function POST(request) {
  const { name, email, message } = await request.json();
  if (!name || !email || !message) return new Response(JSON.stringify({ error: 'Missing fields' }), { status: 400 });
  await prisma.contactMessage.create({ data: { name, email, message } });
  return new Response(JSON.stringify({ ok: true }), { status: 200 });
}
