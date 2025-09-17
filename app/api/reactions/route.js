
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

// GET: include features with character
export async function GET() {
  const items = await prisma.reaction.findMany({
    orderBy: { createdAt: 'desc' },
    include: { features: { include: { character: true } } }
  });
  return new Response(JSON.stringify(items), { status: 200, headers: { 'content-type': 'application/json' } });
}

export async function POST(request) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });

  try {
    const b = await request.json();
    const createFeatures = Array.isArray(b.featured)
      ? b.featured
          .filter(f => f && typeof f.characterId === 'number')
          .map(f => ({ characterId: f.characterId }))
      : [];

    const item = await prisma.reaction.create({
      data: {
        label: b.label,
        emotion: b.emotion || null,
        imageUrl: b.imageUrl || null,
        gifUrl: b.gifUrl || null,
        tags: Array.isArray(b.tags) ? JSON.stringify(b.tags) : null,
        features: { create: createFeatures }
      },
      include: { features: { include: { character: true } } }
    });

    return new Response(JSON.stringify(item), { status: 201, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('reactions POST failed:', e);
    return new Response(JSON.stringify({ error: 'Create failed', detail: String(e?.message || e) }), { status: 500, headers: { 'content-type': 'application/json' } });
  }
}
