export const runtime = 'nodejs';

export async function GET(request) {
  const { searchParams } = new URL(request.url);
  let url = searchParams.get('url');
  if (!url) return new Response(JSON.stringify({ error: 'Missing url' }), { status: 400 });
  url = url.replace(/^https?:\/\/x\.com\//i, 'https://twitter.com/');
  const endpoint = 'https://publish.twitter.com/oembed?omit_script=1&hide_thread=false&align=center&dnt=true&url=' + encodeURIComponent(url);
  try {
    const r = await fetch(endpoint, { headers: { 'User-Agent': 'proper-portfolio/1.0' } });
    if (!r.ok) return new Response(JSON.stringify({ error: 'oEmbed fetch failed', status: r.status }), { status: 502 });
    const data = await r.json();
    return new Response(JSON.stringify({ ok: true, data }), { status: 200 });
  } catch (e) {
    return new Response(JSON.stringify({ error: 'fetch error' }), { status: 500 });
  }
}
