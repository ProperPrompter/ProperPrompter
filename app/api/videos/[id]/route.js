
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET(_request, { params }) {
  const id = Number(params.id);
  const video = await prisma.video.findUnique({ where: { id }, include: { features: { include: { character: true } } } });
  if (!video) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
  return new Response(JSON.stringify(video), { status: 200, headers: { 'content-type': 'application/json' } });
}
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    const id = Number(params.id);
    const b = await request.json();
    const upsertFeatures = Array.isArray(b.featured)
      ? b.featured
          .filter(f => f && typeof f.characterId === 'number')
          .map(f => ({ characterId: f.characterId, variant: f.variant || null }))
      : [];

    const video = await prisma.video.update({
      where: { id },
      data: {
        title: b.title,
        description: b.description,
        category: b.category,
        thumbnail: b.thumbnail,
        videoUrl: b.videoUrl,
        views: b.views,
        likes: b.likes,
        features: {
          deleteMany: { videoId: id },
          create: upsertFeatures
        }
      },
      include: { features: { include: { character: true } } }
    });
    return new Response(JSON.stringify(video), { status: 200, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('videos PUT failed:', e);
    return new Response(
      JSON.stringify({ error: 'Update failed', detail: String(e?.message || e) }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
}
export async function DELETE(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    const id = Number(params.id);
    await prisma.video.delete({ where: { id } });
    return new Response(null, { status: 204, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('videos DELETE failed:', e);
    return new Response(
      JSON.stringify({ error: 'Delete failed', detail: String(e?.message || e) }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
}
