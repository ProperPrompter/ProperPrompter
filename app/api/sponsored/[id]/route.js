
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET(_request, { params }) {
  const id = Number(params.id);
  const item = await prisma.sponsored.findUnique({ where: { id } });
  if (!item) return new Response('Not found', { status: 404 });
  return new Response(JSON.stringify(item), { status: 200 });
}
export async function PUT(request, { params }) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  const id = Number(params.id);
  const b = await request.json();
  const item = await prisma.sponsored.update({ where: { id }, data: {
    brand: b.brand, title: b.title, description: b.description, tweetUrl: b.tweetUrl, likes: b.likes, retweets: b.retweets, replies: b.replies, imageUrl: b.imageUrl,
    impressions: b.impressions
  }});
  return new Response(JSON.stringify(item), { status: 200 });
}
export async function DELETE(request, { params }) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  const id = Number(params.id);
  await prisma.sponsored.delete({ where: { id } });
  return new Response(null, { status: 204 });
}
