export const runtime = 'nodejs';

function normalize(url) {
  return url?.replace(/^https?:\/\/x\.com\//i, 'https://twitter.com/') || '';
}
function parseId(url) {
  try {
    const u = new URL(normalize(url));
    const parts = u.pathname.split('/').filter(Boolean);
    const i = parts.findIndex(p => p === 'status');
    if (i !== -1 && parts[i + 1]) return parts[i + 1].split('?')[0];
    return null;
  } catch { return null; }
}

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  const raw = searchParams.get('url');
  if (!raw) return new Response(JSON.stringify({ error: 'Missing url' }), { status: 400 });
  const url = normalize(raw);
  const id = parseId(url);

  // Always try oEmbed
  let oembed = null;
  try {
    const ro = await fetch('https://publish.twitter.com/oembed?omit_script=1&hide_thread=false&dnt=true&url=' + encodeURIComponent(url));
    if (ro.ok) oembed = await ro.json();
  } catch {}

  // Optional metrics + author info
  let metrics = null, author = null, created_at = null, text = null;
  const token = process.env.X_BEARER_TOKEN;
  if (token && id) {
    try {
      const r = await fetch(
        'https://api.twitter.com/2/tweets/' + id + '?tweet.fields=public_metrics,created_at,text&expansions=author_id&user.fields=name,username,profile_image_url',
        { headers: { Authorization: `Bearer ${token}` } }
      );
      if (r.ok) {
        const j = await r.json();
        const t = j.data;
        const u = j.includes?.users?.[0];
        metrics = t?.public_metrics || null;
        created_at = t?.created_at || null;
        text = t?.text || null;
        if (u) author = { name: u.name, username: u.username, profile_image_url: u.profile_image_url };
      }
    } catch {}
  }

  return new Response(JSON.stringify({ ok: true, url, id, oembed, metrics, author, created_at, text }), { status: 200 });
}
