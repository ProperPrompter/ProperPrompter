
export const runtime = 'nodejs';
export async function POST() {
  const cookie = ['auth_token=', 'Path=/', 'HttpOnly', 'SameSite=Lax', 'Max-Age=0'];
  return new Response(JSON.stringify({ ok: true }), { status: 200, headers: { 'Set-Cookie': cookie.join('; ') } });
}
