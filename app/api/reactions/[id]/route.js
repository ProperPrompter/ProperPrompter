
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET(_request, { params }) {
  const id = Number(params.id);
  const item = await prisma.reaction.findUnique({
    where: { id },
    include: { features: { include: { character: true } } }
  });
  if (!item) return new Response('Not found', { status: 404 });
  return new Response(JSON.stringify(item), { status: 200, headers: { 'content-type': 'application/json' } });
}
export async function PUT(request, { params }) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
  try {
    const id = Number(params.id);
    const b = await request.json();
    const upsertFeatures = Array.isArray(b.featured)
      ? b.featured.filter(f => f && typeof f.characterId === 'number').map(f => ({ characterId: f.characterId }))
      : [];

    const item = await prisma.reaction.update({
      where: { id },
      data: {
        label: b.label,
        emotion: b.emotion,
        imageUrl: b.imageUrl,
        gifUrl: b.gifUrl,
        tags: Array.isArray(b.tags) ? JSON.stringify(b.tags) : null,
        features: { deleteMany: { reactionId: id }, create: upsertFeatures }
      },
      include: { features: { include: { character: true } } }
    });
    return new Response(JSON.stringify(item), { status: 200, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('reactions PUT failed:', e);
    return new Response(JSON.stringify({ error: 'Update failed', detail: String(e?.message || e) }), { status: 500, headers: { 'content-type': 'application/json' } });
  }
}
export async function DELETE(request, { params }) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  const id = Number(params.id);
  await prisma.reaction.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
