
'use client';
import { useEffect, useRef, useState } from 'react';

function normalize(url) {
  return url?.replace(/^https?:\/\/x\.com\//i, 'https://twitter.com/') || '';
}
function parseId(url) {
  try {
    const u = new URL(normalize(url));
    const parts = u.pathname.split('/').filter(Boolean);
    const i = parts.indexOf('status');
    if (i !== -1 && parts[i + 1]) return parts[i + 1].split('?')[0];
  } catch {}
  return null;
}

export default function TweetEmbed({ url, width = 560 }) {
  const mountRef = useRef(null);
  const [loading, setLoading] = useState(true);
  const [failed, setFailed] = useState(false);
  // A monotonically increasing token to invalidate stale async renders (e.g., React StrictMode double-invoke)
  const genRef = useRef(0);

  useEffect(() => {
    const id = parseId(url);
    if (!mountRef.current || !id) { setLoading(false); return; }

    setLoading(true);
    setFailed(false);
    // bump generation and clear any previous embed
    genRef.current += 1;
    const myGen = genRef.current;
    mountRef.current.innerHTML = '';

    const scriptId = 'x-widgets';
    const render = () => {
      try {
        const widgets = window.twttr?.widgets;
        if (!widgets?.createTweet) { setFailed(true); setLoading(false); return; }
        widgets
          .createTweet(id, mountRef.current, {
            theme: 'dark',
            dnt: true,
            align: 'center',
            width,                 // controls width; helps bound height
            conversation: 'none'   // keeps embed compact
          })
          .then((el) => {
            // If a newer render started, remove this stale iframe to avoid duplicates
            if (myGen !== genRef.current) { try { el?.remove?.(); } catch {} return; }
            setLoading(false);
          })
          .catch(() => {
            if (myGen !== genRef.current) return; // ignore errors from stale renders
            setFailed(true);
            setLoading(false);
          });
      } catch {
        if (myGen !== genRef.current) return;
        setFailed(true);
        setLoading(false);
      }
    };

    if (!document.getElementById(scriptId)) {
      const s = document.createElement('script');
      s.id = scriptId;
      s.async = true;
      s.src = 'https://platform.twitter.com/widgets.js';
      s.onload = render;
      document.body.appendChild(s);
    } else {
      render();
    }

    return () => {
      // Invalidate this render and clear container
      genRef.current += 1;
      if (mountRef.current) mountRef.current.innerHTML = '';
    };
  }, [url, width]);

  return (
    <div className="tweet-embed-wrapper">
      <div ref={mountRef} className="tweet-box" />
      {loading && <div className="spinner" aria-label="Loading post…" />}
      {!loading && failed && (
        <p className="muted" style={{ marginTop: 8 }}>
          Couldn’t load the post. <a href={normalize(url)} target="_blank" rel="noreferrer">Open on X</a>
        </p>
      )}
    </div>
  );
}
