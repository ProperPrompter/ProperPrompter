
import { getAuthUser } from '@/lib/auth.js';
export const runtime = 'nodejs';
export async function GET(request) {
  const user = await getAuthUser(request);
  return new Response(JSON.stringify({ user }), { status: 200 });
}
