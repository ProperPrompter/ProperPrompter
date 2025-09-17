
'use client';
import { useEffect, useMemo, useRef, useState } from 'react';

export default function ReactionsPage() {
  const [items, setItems] = useState([]);
  const [characters, setCharacters] = useState([]);
  const barRef = useRef(null);

  // Filters
  const [collapsed, setCollapsed] = useState(false);
  const [tagInput, setTagInput] = useState('');
  const [tags, setTags] = useState([]);           // string[]
  const [selectedChars, setSelectedChars] = useState([]); // number[]

  // Shuffle helper — randomize once per page load
  function shuffleOnce(list) {
    const a = Array.from(list || []);
    for (let i = a.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [a[i], a[j]] = [a[j], a[i]];
    }
    return a;
  }

  // Load data
  useEffect(() => {
    fetch('/api/reactions', { cache: 'no-store' })
      .then(r => r.json())
      .then(list => setItems(shuffleOnce(list)))
      .catch(() => setItems([]));
    fetch('/api/characters', { cache: 'no-store' }).then(r => r.json()).then(setCharacters).catch(()=>setCharacters([]));
  }, []);

  // Persist collapse
  useEffect(() => {
    const raw = localStorage.getItem('reactions.sidebar.collapsed');
    if (raw === 'true') setCollapsed(true);
  }, []);
  useEffect(() => {
    localStorage.setItem('reactions.sidebar.collapsed', collapsed ? 'true' : 'false');
  }, [collapsed]);

  // Filtering
  const filtered = useMemo(() => {
    const tset = new Set(tags.map(t => t.toLowerCase()));
    return items.map(x => ({
      ...x,
      _tags: Array.isArray(x.tags) ? x.tags : (typeof x.tags === 'string' ? (JSON.parse(x.tags || '[]')) : [])
    })).filter(x => {
      const rxTags = Array.isArray(x._tags) ? x._tags.map(s => String(s).toLowerCase()) : [];
      const hasTag = tags.length === 0 ? true : rxTags.some(t => tset.has(t));

      const rxCharIds = new Set((x.features || []).map(f => f.characterId || f.character?.id).filter(Boolean));
      const hasChar = selectedChars.length === 0 ? true : selectedChars.some(id => rxCharIds.has(id));

      return hasTag && hasChar;
    });
  }, [items, tags, selectedChars]);

  // Character select
  function toggleChar(id) {
    id = Number(id);
    setSelectedChars(prev => prev.includes(id) ? prev.filter(x => x !== id) : [...prev, id]);
  }
  const charById = (id) => characters.find(c => c.id === id);

  // Add tag from input
  function addTagFromInput() {
    const t = (tagInput || '').trim().toLowerCase();
    if (t && !tags.includes(t)) setTags([...tags, t]);
    setTagInput('');
  }

  // Active chips (top)
  const activeChips = [
    ...tags.map(t => ({ kind: 'tag', label: t, onClear: () => setTags(tags.filter(x => x !== t)) })),
    ...selectedChars.map(id => {
      const c = charById(id);
      const label = c ? `${c.name}${c.type ? ` (${c.type})` : ''}` : `#${id}`;
      return { kind: 'char', id, label, onClear: () => toggleChar(id) };
    })
  ];

  // Split filtered items into 3 columns (round-robin)
  const col1 = [], col2 = [], col3 = [];
  filtered.forEach((item, i) => {
    (i % 3 === 0 ? col1 : i % 3 === 1 ? col2 : col3).push(item);
  });

  // Update CSS var for filterbar height (gap handled via CSS margin)
  useEffect(() => {
    function updateVars() {
      const h = (!collapsed && barRef.current) ? `${barRef.current.offsetHeight}px` : '0px';
      document.documentElement.style.setProperty('--filterbar-h', h);
    }
    updateVars();
    const ro = new ResizeObserver(updateVars);
    if (barRef.current) ro.observe(barRef.current);
    window.addEventListener('resize', updateVars);
    return () => { ro.disconnect?.(); window.removeEventListener('resize', updateVars); };
  }, [collapsed, activeChips.length]);

  function renderCard(x) {
    const raw = x.gifUrl || x.imageUrl || '';
    const isVideo = /\.mp4$|\.webm$/i.test(raw) || /\/video\/upload\//i.test(raw);
    const src = raw;
    const fileName = (x.label ? x.label.replace(/[^\w\-]+/g, '_') : 'reaction') + (src.match(/\.(mp4|webm)$/i) ? '' : (src.includes('.gif') ? '.gif' : ''));

    return (
      <div className="card media gif-card" key={x.id}>
        <div className="media-wrap" style={{ position: 'relative' }}>
          {isVideo ? (
            <video src={src} playsInline muted autoPlay loop controls={false} />
          ) : (
            <img src={src} alt={x.label || 'gif'} draggable={false} />
          )}
          <div className="gif-overlay">
            <a className="dl-btn" href={src} download={fileName} target="_blank" rel="noopener noreferrer" aria-label="Download GIF" onClick={(e) => e.stopPropagation()}>
              <svg width="24" height="24" viewBox="0 0 24 24" fill="none" aria-hidden="true">
                <path d="M12 3v12m0 0 4-4m-4 4-4-4" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"/>
                <path d="M5 20h14" stroke="currentColor" strokeWidth="2" strokeLinecap="round"/>
              </svg>
            </a>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2>GIFs</h2>

      {/* Expanded filter bar OR collapsed toggle */}
      {!collapsed ? (
        <div className="filterbar" ref={barRef}>
          <div className="left">
            {activeChips.length > 0 && <span className="label">Filters:</span>}
            {activeChips.map((c, i) => (
              <span className="chip is-active" key={i}>
                {c.label}
                <span className="x" onClick={c.onClear} aria-label={`remove ${c.label}`}>×</span>
              </span>
            ))}
            {activeChips.length > 0 && (
              <button className="clear-link" onClick={() => { setTags([]); setSelectedChars([]); }}>
                Clear all
              </button>
            )}
          </div>
          <div className="right">
            <button
              className="icon-btn"
              aria-label="Hide filters"
              aria-pressed="true"
              onClick={() => setCollapsed(true)}
              title="Hide filters"
            >
              {/* X icon */}
              <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
                <path d="M6 6l12 12M6 18L18 6" stroke="currentColor" strokeWidth="2" strokeLinecap="round" />
              </svg>
            </button>
          </div>
        </div>
      ) : (
        <div className="filter-toggle">
          <button
            className="icon-btn"
            aria-label="Show filters"
            aria-pressed="false"
            onClick={() => setCollapsed(false)}
            title="Show filters"
          >
            {/* funnel icon */}
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
              <path d="M3 5a1 1 0 0 1 1-1h16a1 1 0 0 1 .8 1.6L15 13.3V19a1 1 0 0 1-1.5.86l-3-1.8A1 1 0 0 1 10 17v-3.7L3.2 5.6A1 1 0 0 1 3 5z"/>
            </svg>
          </button>
        </div>
      )}
      {/* Spacer below the filter bar to maintain constant gap for columns and panel */}
      {!collapsed && <div className="filterbar-spacer" />}

      {/* 3-column masonry layout with column 3 stacking sidebar + cards in same cell */}
      <div className="page-grid3">
        {/* Column 1 */}
        <div className="masonry-col" style={{ gridColumn: '1 / 2' }}>
          {col1.map(renderCard)}
        </div>

        {/* Column 2 */}
        <div className="masonry-col" style={{ gridColumn: '2 / 3' }}>
          {col2.map(renderCard)}
        </div>

        {/* Column 3 — sidebar + cards stacked in same grid cell */}
        <div className="col3-stack" style={{ gridColumn: '3 / 4' }}>
          {!collapsed && (
            <aside className="sidebar">
              <h4>Tags</h4>
              <input
                className="input"
                placeholder="type a tag and press Enter"
                value={tagInput}
                onChange={e => setTagInput(e.target.value)}
                onKeyDown={e => { if (e.key === 'Enter') { e.preventDefault(); addTagFromInput(); } }}
              />
              {tags.length > 0 && (
                <div className="chips" style={{ marginTop: 6 }}>
                  {tags.map(t => (
                    <span className="chip is-active" key={t}>
                      {t}
                      <span className="x" onClick={() => setTags(tags.filter(x => x !== t))}>×</span>
                    </span>
                  ))}
                </div>
              )}

              <h4 style={{ marginTop: 12 }}>Characters</h4>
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
                      {c.imageUrl ? <img src={c.imageUrl} alt="" /> : <div className="avatar-fallback square" style={{ width: 64, height: 64 }} />}
                      <div className="name">{c.name}</div>
                      {c.type && <div className="type">{c.type}</div>}
                    </div>
                  );
                })}
              </div>
            </aside>
          )}
          <div className="masonry-col">
            {col3.map(renderCard)}
          </div>
        </div>
      </div>
    </div>
  );
}
