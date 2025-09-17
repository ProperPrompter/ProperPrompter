
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET() {
  const items = await prisma.character.findMany({ orderBy: { createdAt: 'desc' } });
  return new Response(JSON.stringify(items), { status: 200, headers: { 'content-type': 'application/json' } });
}
export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    const b = await request.json();
    const item = await prisma.character.create({ data: {
      name: b.name,
      type: b.type || 'human',
      genre: b.genre || null,
      description: b.description || null,
      appearances: b.appearances ?? 0,
      totalViews: b.totalViews ?? 0,
      imageUrl: b.imageUrl || null,
      icon: b.icon || null
    }});
    return new Response(JSON.stringify(item), { status: 201, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('characters POST failed:', e);
    return new Response(
      JSON.stringify({ error: 'Create failed', detail: String(e?.message || e) }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
}
