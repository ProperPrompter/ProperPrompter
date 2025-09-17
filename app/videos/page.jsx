
"use client";
import { useEffect, useMemo, useState } from 'react';
import Modal from '@/components/Modal.jsx';

function youtubeId(url) {
  try {
    const u = new URL(url);
    if (u.hostname.includes('youtu.be')) return u.pathname.slice(1);
    if (u.hostname.includes('youtube.com')) {
      const v = u.searchParams.get('v'); if (v) return v;
      const m = u.pathname.match(/\/embed\/([a-zA-Z0-9_-]+)/); if (m) return m[1];
    }
  } catch {}
  return null;
}

export default function VideosPage() {
  // Data
  const [videos, setVideos] = useState([]);
  const [characters, setCharacters] = useState([]);

  // Filters
  const [genre, setGenre] = useState('all');
  const [queryRaw, setQueryRaw] = useState('');
  const [query, setQuery] = useState('');
  const [selectedChars, setSelectedChars] = useState([]); // number[]
  const [collapsed, setCollapsed] = useState(false);

  // Modal
  const [open, setOpen] = useState({ id: null, url: '', ytId: null, item: null });
  const [loading, setLoading] = useState(false);

  // Load data
  useEffect(() => {
    fetch('/api/videos', { cache: 'no-store' }).then(r => r.json()).then(setVideos).catch(()=>setVideos([]));
    fetch('/api/characters', { cache: 'no-store' }).then(r => r.json()).then(setCharacters).catch(()=>setCharacters([]));
  }, []);

  // Persist collapse
  useEffect(() => {
    const raw = localStorage.getItem('videos.sidebar.collapsed');
    if (raw === 'true') setCollapsed(true);
  }, []);
  useEffect(() => {
    localStorage.setItem('videos.sidebar.collapsed', collapsed ? 'true' : 'false');
  }, [collapsed]);

  // Debounce search
  useEffect(() => {
    const t = setTimeout(() => setQuery(queryRaw.trim().toLowerCase()), 200);
    return () => clearTimeout(t);
  }, [queryRaw]);

  // Genre list
  const genres = useMemo(() => {
    const set = new Set();
    videos.forEach(v => { if (v.category) set.add(String(v.category).toLowerCase()); });
    return ['all', ...Array.from(set)];
  }, [videos]);

  // Filtering (OR semantics for characters)
  const filtered = useMemo(() => {
    const q = query;
    return videos.filter(v => {
      const g = (v.category || '').toLowerCase();
      const matchesGenre = genre === 'all' || g === genre;

      const names = (v.features || []).map(f => (f.character?.name || '')).join(' ');
      const haystack = `${v.title || ''} ${v.description || ''} ${names}`.toLowerCase();
      const matchesQuery = !q || haystack.includes(q);

      const ids = new Set((v.features || []).map(f => f.characterId || f.character?.id).filter(Boolean));
      const matchesChars = selectedChars.length === 0 ? true : selectedChars.some(id => ids.has(id));

      return matchesGenre && matchesQuery && matchesChars;
    });
  }, [videos, genre, query, selectedChars]);

  const count = filtered.length;

  // Character selection
  function toggleChar(id) {
    id = Number(id);
    setSelectedChars(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }

  // Modal open
  function openVideo(v) {
    const yt = youtubeId(v.videoUrl || '');
    setLoading(!!yt);
    setOpen({ id: v.id, url: v.videoUrl || '', ytId: yt, item: v });
  }
  function keyOpen(e, v) {
    if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); openVideo(v); }
  }

  const charById = (id) => characters.find(c => c.id === id);

  // Active filters (chips)
  const activeChips = [
    ...(genre !== 'all' ? [{ kind: 'genre', label: genre, onClear: () => setGenre('all') }] : []),
    ...selectedChars.map(id => {
      const c = charById(id);
      const label = c ? `${c.name}${c.type ? ` (${c.type})` : ''}` : `#${id}`;
      return { kind: 'char', id, label, onClear: () => toggleChar(id) };
    }),
    ...(query ? [{ kind: 'query', label: `"${query}"`, onClear: () => setQueryRaw('') }] : [])
  ];

  return (
    <div>
      <h2>Videos</h2>
      {/* Top-right Filters toggle */}
      <div className="videos-actions">
        <button
          className="icon-btn"
          aria-label={collapsed ? 'Show filters' : 'Hide filters'}
          aria-pressed={!collapsed}
          onClick={() => setCollapsed(s => !s)}
          title="Filters"
        >
          {collapsed ? (
            /* Funnel icon (closed state) */
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .8 1.6L15 13.3V19a1 1 0 0 1-1.5.86l-3-1.8A1 1 0 0 1 10 17v-3.7L3.2 5.6A1 1 0 0 1 3 5z"/>
            </svg>
          ) : (
            /* X icon (open state) */
            <svg width="12" height="12" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" stroke-width="2" stroke-linecap="round" />
            </svg>
          )}
        </button>
      </div>

      {/* ACTIVE FILTERS ROW */}
      {activeChips.length > 0 && (
        <div className="active-filters">
          <span className="label">Filters:</span>
          {activeChips.map((c, i) => (
            <span className={`chip is-active`} key={i}>
              {c.label}
              <span className="x" onClick={c.onClear} aria-label={`remove ${c.label}`}>×</span>
            </span>
          ))}
          <button className="clear-link" onClick={() => { setGenre('all'); setSelectedChars([]); setQueryRaw(''); }}>Clear all</button>
        </div>
      )}

      <div className="page-grid3">
        {/* Sidebar pinned at top-right */}
        {!collapsed && (
          <aside className="sidebar" style={{ gridColumn: '3 / 4', gridRow: '1 / auto' }}>
            {/* Search */}
            <h4>Search</h4>
            <input
              className="input"
              placeholder="Search videos…"
              value={queryRaw}
              onChange={e => setQueryRaw(e.target.value)}
            />

            {/* Genre */}
            <h4>Genre</h4>
            <div className="filters-row" style={{ marginBottom: 6 }}>
              {genres.map(g => (
                <button
                  key={g}
                  className="pill"
                  aria-pressed={genre === g}
                  onClick={() => setGenre(g)}
                >
                  {g === 'all' ? 'All' : g}
                </button>
              ))}
            </div>

            {/* Characters */}
            <h4>Characters</h4>
            <div className="char-grid">
              {characters.map(c => {
                const active = selectedChars.includes(c.id);
                return (
                  <div
                    key={c.id}
                    className={`char-tile ${active ? 'is-selected' : ''}`}
                    onClick={() => toggleChar(c.id)}
                    onKeyDown={e => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); toggleChar(c.id); } }}
                    role="button"
                    tabIndex={0}
                    aria-pressed={active}
                    aria-label={`toggle ${c.name}`}
                  >
                    {c.imageUrl
                      ? <img src={c.imageUrl} alt="" />
                      : <div className="avatar-fallback square" style={{ width: 64, height: 64 }} />}
                    <div className="name">{c.name}</div>
                    {c.type && <div className="type">{c.type}</div>}
                  </div>
                );
              })}
            </div>
          </aside>
        )}

        {/* Cards flow across 3 columns */}
        <div className="cards-flow">
          {filtered.map(v => (
            <div
              key={v.id}
              className="card media clickable"
              role="button"
              tabIndex={0}
              aria-label={`Open video ${v.title}`}
              onClick={() => openVideo(v)}
              onKeyDown={(e) => keyOpen(e, v)}
              style={{ gridColumn: 'auto / span 1' }}
            >
              {v.thumbnail && <img src={v.thumbnail} alt={v.title} className="media-fluid" draggable={false} />}
              <div className="pad">
                <h3>{v.title}</h3>
                <div className="badge">{v.category || 'uncategorized'}</div>
                {v.description && <p>{v.description}</p>}
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* MODAL (kept from previous version) */}
      <Modal open={!!open.id} onClose={() => setOpen({ id: null, url: '', ytId: null, item: null })} className="video-modal">
        {open.item ? (
          <div className="video-detail-grid">
            <div className="video-left">
              {open.ytId ? (
                <div className="iframe-wrap">
                  {loading && <div className="spinner" aria-label="Loading video…" />}
                  <iframe
                    onLoad={() => setLoading(false)}
                    src={`https://www.youtube-nocookie.com/embed/${open.ytId}?autoplay=1&rel=0`}
                    title="YouTube video player"
                    allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture; web-share"
                    allowFullScreen
                  />
                </div>
              ) : (
                <video src={open.url} controls autoPlay style={{ width: '100%', borderRadius: 12 }} />
              )}
            </div>
            <aside className="video-right">
              <h3 style={{ marginTop: 0 }}>{open.item.title}</h3>
              {open.item.category && <div className="badge" style={{ marginBottom: 8 }}>{open.item.category}</div>}
              {open.item.description && <p className="muted" style={{ whiteSpace: 'pre-wrap' }}>{open.item.description}</p>}
              {Array.isArray(open.item.features) && open.item.features.length > 0 && (
                <>
                  <h4 style={{ marginTop: 16 }}>Featured Characters</h4>
                  <div className="feature-grid">
                    {open.item.features.map(f => {
                      const ch = f.character || {};
                      return (
                        <div key={`${f.characterId || ch.id}-${f.variant || ''}`} className="feature-card">
                          {ch.imageUrl
                            ? <img src={ch.imageUrl} alt={ch.name || ''} className="square" style={{ width: 72, height: 72 }} />
                            : <div className="avatar-fallback">{(ch.name || '?').slice(0,1)}</div>}
                          <div className="feature-name">{ch.name || 'Character'}</div>
                          {ch.type && <div className="feature-variant">{ch.type}</div>}
                        </div>
                      );
                    })}
                  </div>
                </>
              )}
              <p className="muted" style={{ marginTop: 12, textAlign: 'right' }}>
                <a href={open.url} target="_blank" rel="noreferrer">Open on YouTube</a>
              </p>
            </aside>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
