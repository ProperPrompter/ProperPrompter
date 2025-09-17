
import prisma from '@/lib/db.js';
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';

export async function GET(_request, { params }) {
  const id = Number(params.id);
  const item = await prisma.character.findUnique({ where: { id } });
  if (!item) return new Response(JSON.stringify({ error: 'Not found' }), { status: 404, headers: { 'content-type': 'application/json' } });
  return new Response(JSON.stringify(item), { status: 200, headers: { 'content-type': 'application/json' } });
}
export async function PUT(request, { params }) {
  try {
    const user = await getAuthUser(request);
    if (!user) return new Response(JSON.stringify({ error: 'Unauthorized' }), { status: 401, headers: { 'content-type': 'application/json' } });
    const id = Number(params.id);
    const b = await request.json();
    const item = await prisma.character.update({ where: { id }, data: {
      name: b.name,
      type: b.type,
      genre: b.genre,
      description: b.description,
      appearances: b.appearances,
      totalViews: b.totalViews,
      imageUrl: b.imageUrl,
      icon: b.icon
    }});
    return new Response(JSON.stringify(item), { status: 200, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('characters PUT failed:', e);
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
    await prisma.character.delete({ where: { id } });
    return new Response(null, { status: 204, headers: { 'content-type': 'application/json' } });
  } catch (e) {
    console.error('characters DELETE failed:', e);
    return new Response(
      JSON.stringify({ error: 'Delete failed', detail: String(e?.message || e) }),
      { status: 500, headers: { 'content-type': 'application/json' } }
    );
  }
}
