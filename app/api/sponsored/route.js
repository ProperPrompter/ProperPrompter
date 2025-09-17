
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET() {
  const items = await prisma.sponsored.findMany({ orderBy: { createdAt: 'desc' } });
  return new Response(JSON.stringify(items), { status: 200 });
}
export async function POST(request) {
  const user = await getAuthUser(request);
  if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401 });
  const b = await request.json();
  const item = await prisma.sponsored.create({ data: {
    brand: b.brand, title: b.title, description: b.description || null, tweetUrl: b.tweetUrl || null,
    likes: b.likes ?? 0, retweets: b.retweets ?? 0, replies: b.replies ?? 0, imageUrl: b.imageUrl || null,
    impressions: b.impressions ?? 0
  }});
  return new Response(JSON.stringify(item), { status: 201 });
}
