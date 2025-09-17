
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const category = searchParams.get('category') || undefined;
  const videos = await prisma.video.findMany({
    where: category ? { category } : undefined,
    orderBy: { createdAt: 'desc' },
    include: { features: { include: { character: true } } }
  });
  return new Response(JSON.stringify(videos), { status: 200, headers: { 'content-type': 'application/json' } });
}

export async function POST(request) {
  try {
    const user = await getAuthUser(request);
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    const body = await request.json();
    const createFeatures = Array.isArray(body.featured)
      ? body.featured
          .filter(f => f && typeof f.characterId === 'number')
          .map(f => ({ characterId: f.characterId, variant: f.variant || null }))
      : [];
    const video = await prisma.video.create({
      data: {
        title: body.title,
        description: body.description || null,
        category: body.category || null,
        thumbnail: body.thumbnail || null,
        videoUrl: body.videoUrl || null,
        features: { create: createFeatures }
      },
      include: { features: { include: { character: true } } }
    });
    return new Response(JSON.stringify(video), { status: 201, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('videos POST failed:', e);
    return new Response(
      JSON.stringify({ error: 'Create failed', detail: String(e?.message || e) }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
}
