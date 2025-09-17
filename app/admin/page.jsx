"use client";
import { useEffect, useState, useMemo } from 'react';
import TweetEmbed from '@/components/TweetEmbed.jsx';
import Tabs from '@/components/Tabs.jsx';

export default function AdminPage() {
  const [me, setMe] = useState(null);
  const [activeTab, setActiveTab] = useState(0);
  // persist active tab
  useEffect(() => {
    try {
      const saved = localStorage.getItem('admin.activeTab');
      if (saved !== null) setActiveTab(parseInt(saved, 10) || 0);
    } catch {}
  }, []);
  useEffect(() => {
    try { localStorage.setItem('admin.activeTab', String(activeTab)); } catch {}
  }, [activeTab]);

  const [videos, setVideos] = useState([]);
  const [characters, setCharacters] = useState([]);
  const [reactions, setReactions] = useState([]);
  const [sponsored, setSponsored] = useState([]);

  const [videoForm, setVideoForm] = useState({ title: '', description: '', category: 'narrative', videoUrl: '', thumbnail: null, featured: [] });
  const [charForm, setCharForm] = useState({ name: '', type: 'human', description: '', image: null });
  const [gifForm, setGifForm] = useState({ label: '', emotion: '', image: null, gif: null, tags: [], featured: [] });
  const [gifTagInput, setGifTagInput] = useState('');
  const [sponForm, setSponForm] = useState({ brand: '', title: '', description: '', impressions: 0, likes: 0, retweets: 0, replies: 0, image: null, tweetUrl: '' });
  const [videoSaving, setVideoSaving] = useState(false);
  const [charSaving, setCharSaving] = useState(false);
  const [gifSaving, setGifSaving] = useState(false);
  const [sponSaving, setSponSaving] = useState(false);
  const [flash, setFlash] = useState({ kind: null, type: null, msg: '' });
  const [videoEdit, setVideoEdit] = useState(null);
  const [charEdit, setCharEdit] = useState(null);
  const [gifEdit, setGifEdit] = useState(null);
  const [sponEdit, setSponEdit] = useState(null);
  const [videoSort, setVideoSort] = useState('new');
  const [charSort, setCharSort] = useState('new');
  const [gifSort, setGifSort] = useState('new');
  const [sponSort, setSponSort] = useState('new');
  const [gifFilter, setGifFilter] = useState('');

  const videosSorted = useMemo(() => {
    const arr = [...videos];
    if (videoSort === 'new') arr.sort((a,b)=> (b.createdAt?new Date(b.createdAt)-new Date(a.createdAt):b.id-a.id));
    else if (videoSort === 'old') arr.sort((a,b)=> (a.createdAt?new Date(a.createdAt)-new Date(b.createdAt):a.id-b.id));
    else if (videoSort === 'title') arr.sort((a,b)=> (a.title||'').localeCompare(b.title||''));
    return arr;
  }, [videos, videoSort]);
  const charactersSorted = useMemo(() => {
    const arr = [...characters];
    if (charSort === 'new') arr.sort((a,b)=> (b.createdAt?new Date(b.createdAt)-new Date(a.createdAt):b.id-a.id));
    else if (charSort === 'old') arr.sort((a,b)=> (a.createdAt?new Date(a.createdAt)-new Date(b.createdAt):a.id-b.id));
    else if (charSort === 'title') arr.sort((a,b)=> (a.name||'').localeCompare(b.name||''));
    return arr;
  }, [characters, charSort]);
  const gifsSorted = useMemo(() => {
    let arr = [...reactions];
    if (gifFilter) arr = arr.filter(x => (x.emotion||'').toLowerCase().includes(gifFilter.toLowerCase()));
    if (gifSort === 'new') arr.sort((a,b)=> (b.createdAt?new Date(b.createdAt)-new Date(a.createdAt):b.id-a.id));
    else if (gifSort === 'old') arr.sort((a,b)=> (a.createdAt?new Date(a.createdAt)-new Date(b.createdAt):a.id-b.id));
    else if (gifSort === 'title') arr.sort((a,b)=> (a.label||'').localeCompare(b.label||''));
    return arr;
  }, [reactions, gifSort, gifFilter]);
  const sponsoredSorted = useMemo(() => {
    const arr = [...sponsored];
    if (sponSort === 'new') arr.sort((a,b)=> (b.createdAt?new Date(b.createdAt)-new Date(a.createdAt):b.id-a.id));
    else if (sponSort === 'old') arr.sort((a,b)=> (a.createdAt?new Date(a.createdAt)-new Date(b.createdAt):a.id-b.id));
    else if (sponSort === 'title') arr.sort((a,b)=> (a.title||'').localeCompare(b.title||''));
    return arr;
  }, [sponsored, sponSort]);

  useEffect(() => {
    fetch('/api/auth/me').then(r => r.json()).then(d => setMe(d.user));
    refreshAll();
  }, []);

  function refreshAll() {
    refreshVideos(); refreshCharacters(); refreshReactions(); refreshSponsored();
  }
  function refreshVideos() { fetch('/api/videos', { cache: 'no-store' }).then(r => r.json()).then(setVideos); }
  function refreshCharacters() { fetch('/api/characters', { cache: 'no-store' }).then(r => r.json()).then(setCharacters); }
  function refreshReactions() { fetch('/api/reactions', { cache: 'no-store' }).then(r => r.json()).then(setReactions); }
  function refreshSponsored() { fetch('/api/sponsored', { cache: 'no-store' }).then(r => r.json()).then(setSponsored); }

  async function uploadFile(file) {
    const sizeMB = file.size / (1024 * 1024);
    if (sizeMB > 10) {
      throw new Error(`File is ${sizeMB.toFixed(1)} MB. Max is 10 MB.`);
    }
    const fd = new FormData();
    fd.append('file', file);
    const res = await fetch('/api/upload', { method: 'POST', body: fd, credentials: 'include' });
    const ct = res.headers.get('content-type') || '';
    const j = ct.includes('application/json') ? await res.json().catch(() => null) : null;
    if (!res.ok || !j?.url) {
      const msg = j?.error || 'Upload failed';
      const detail = j?.detail ? ` — ${j.detail}` : '';
      throw new Error(msg + detail);
    }
    return j.url;
  }

  // Removed live metric fetching; metrics are entered manually.

  async function createVideo(e) {
    e.preventDefault();
    try {
      setVideoSaving(true);
      let thumbUrl = videoForm.thumbnail;
      if (videoForm.thumbnail instanceof File) thumbUrl = await uploadFile(videoForm.thumbnail);
  const body = { title: videoForm.title, description: videoForm.description, category: videoForm.category, videoUrl: videoForm.videoUrl, thumbnail: thumbUrl, featured: (videoForm.featured || []).map(id => ({ characterId: Number(id) })) };
  const res = await fetch(videoEdit ? `/api/videos/${videoEdit}` : '/api/videos', { method: videoEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
  const ct = res.headers.get('content-type') || '';
  let payload = null;
  if (ct.includes('application/json')) payload = await res.json().catch(() => null);
  if (!res.ok) throw new Error(payload?.error || `Save failed (${res.status})`);
  setVideoForm({ title: '', description: '', category: 'narrative', videoUrl: '', thumbnail: null, featured: [] });
      setVideoEdit(null);
      refreshVideos();
      setFlash({ kind: 'video', type: 'success', msg: 'Saved' });
      setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 2000);
  } catch (err) { console.error(err); setFlash({ kind: 'video', type: 'error', msg: err?.message || 'Upload/save failed' }); setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 3000); }
    finally { setVideoSaving(false); }
  }

  async function createCharacter(e) {
    e.preventDefault();
    try {
      setCharSaving(true);
      let imageUrl = charForm.image;
      if (charForm.image instanceof File) imageUrl = await uploadFile(charForm.image);
      const body = {
        name: charForm.name,
        type: charForm.type,
        description: charForm.description,
        imageUrl
      };
      const res = await fetch(charEdit ? `/api/characters/${charEdit}` : '/api/characters', { method: charEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const ct = res.headers.get('content-type') || '';
      let payload = null;
      if (ct.includes('application/json')) payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.error || `Save failed (${res.status})`);
      setCharForm({ name: '', type: 'human', description: '', image: null });
      setCharEdit(null);
      refreshCharacters();
      setFlash({ kind: 'character', type: 'success', msg: 'Saved' });
      setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 2000);
  } catch (err) { console.error(err); setFlash({ kind: 'character', type: 'error', msg: err?.message || 'Upload/save failed' }); setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 3000); }
    finally { setCharSaving(false); }
  }

  async function createGif(e) {
    e.preventDefault();
    try {
      setGifSaving(true);
      let imageUrl = gifForm.image;
      if (gifForm.image instanceof File) imageUrl = await uploadFile(gifForm.image);
      let gifUrl = gifForm.gif;
      if (gifForm.gif instanceof File) gifUrl = await uploadFile(gifForm.gif);
      const body = { 
        label: gifForm.label, 
        emotion: gifForm.emotion, 
        imageUrl, 
        gifUrl,
        tags: Array.isArray(gifForm.tags) ? gifForm.tags : [],
        featured: (gifForm.featured || []).map(id => ({ characterId: Number(id) }))
      };
      const res = await fetch(gifEdit ? `/api/reactions/${gifEdit}` : '/api/reactions', { method: gifEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      const ct = res.headers.get('content-type') || '';
      let payload = null;
      if (ct.includes('application/json')) payload = await res.json().catch(() => null);
      if (!res.ok) throw new Error(payload?.error || `Save failed (${res.status})`);
      setGifForm({ label: '', emotion: '', image: null, gif: null, tags: [], featured: [] });
      setGifTagInput('');
      setGifEdit(null);
      refreshReactions();
      setFlash({ kind: 'gif', type: 'success', msg: 'Saved' });
      setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 2000);
  } catch (err) { console.error(err); setFlash({ kind: 'gif', type: 'error', msg: err?.message || 'Upload/save failed' }); setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 3000); }
    finally { setGifSaving(false); }
  }

  async function createSponsored(e) {
    e.preventDefault();
    try {
      setSponSaving(true);
      let imageUrl = sponForm.image;
      if (sponForm.image instanceof File) imageUrl = await uploadFile(sponForm.image);

      const body = {
        brand: sponForm.brand,
        title: sponForm.title,
        description: sponForm.description,
        impressions: Number(sponForm.impressions || 0),
        likes: Number(sponForm.likes || 0),
        retweets: Number(sponForm.retweets || 0),
        replies: Number(sponForm.replies || 0),
        imageUrl,
        tweetUrl: sponForm.tweetUrl
      };
      const res = await fetch(sponEdit ? `/api/sponsored/${sponEdit}` : '/api/sponsored', { method: sponEdit ? 'PUT' : 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) });
      if (!res.ok) throw new Error('Save failed');
  setSponForm({ brand: '', title: '', description: '', impressions: 0, likes: 0, retweets: 0, replies: 0, image: null, tweetUrl: '' });
      setSponEdit(null);
      refreshSponsored();
      setFlash({ kind: 'sponsored', type: 'success', msg: 'Saved' });
      setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 2000);
  } catch (err) { console.error(err); setFlash({ kind: 'sponsored', type: 'error', msg: err?.message || 'Upload/save failed' }); setTimeout(()=>setFlash({ kind: null, type: null, msg: '' }), 3000); }
    finally { setSponSaving(false); }
  }

  async function remove(kind, id) {
    if (!confirm('Delete this item?')) return;
    await fetch(`/api/${kind}/${id}`, { method: 'DELETE' });
    if (kind === 'videos') refreshVideos();
    if (kind === 'characters') refreshCharacters();
    if (kind === 'reactions') refreshReactions();
    if (kind === 'sponsored') refreshSponsored();
  }

  if (!me) {
    return <div><p className="badge">You need to log in. Go to /login</p></div>;
  }

  const VideosTab = (
    <div>
      <h3>Create video</h3>
      <form className="form" onSubmit={createVideo}>
        <input required className="input" placeholder="Title" value={videoForm.title} onChange={e=>setVideoForm({...videoForm, title: e.target.value})} />
        <div className="row">
          <select className="select" value={videoForm.category} onChange={e=>setVideoForm({...videoForm, category: e.target.value})}>
            <option value="narrative">narrative</option>
            <option value="comedy">comedy</option>
            <option value="drama">drama</option>
            <option value="tutorial">tutorial</option>
          </select>
          <input className="input" placeholder="Video URL (Cloudinary, YouTube, etc)" value={videoForm.videoUrl} onChange={e=>setVideoForm({...videoForm, videoUrl: e.target.value})} />
        </div>
        <textarea className="textarea" placeholder="Description" value={videoForm.description} onChange={e=>setVideoForm({...videoForm, description: e.target.value})} />
        <label className="muted" style={{ marginTop: 8 }}>Featured characters</label>
        <div className="row">
          <select
            className="select"
            onChange={e => {
              const id = Number(e.target.value);
              if (!id) return;
              if (!videoForm.featured.includes(id)) {
                setVideoForm({ ...videoForm, featured: [...videoForm.featured, id] });
              }
              e.target.value = '';
            }}
          >
            <option value="">Add character…</option>
            {characters.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}{c.type ? ` (${c.type})` : ''}
              </option>
            ))}
          </select>
        </div>

        {videoForm.featured.length > 0 && (
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            {videoForm.featured.map((id) => {
              const c = characters.find(x => x.id === id);
              return (
                <div key={id} className="feature-row" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {c?.imageUrl
                    ? <img src={c.imageUrl} alt="" className="square" style={{ width: 28, height: 28, borderRadius: 6 }} />
                    : <div className="badge">no img</div>}
                  <span style={{ minWidth: 160 }}>{c ? `${c.name}${c.type ? ` (${c.type})` : ''}` : `Character ${id}`}</span>
                  <button className="button" type="button" onClick={() => {
                    setVideoForm({ ...videoForm, featured: videoForm.featured.filter(x => x !== id) });
                  }}>Remove</button>
                </div>
              );
            })}
          </div>
        )}
  <input className="input" type="file" onChange={e=>setVideoForm({...videoForm, thumbnail: e.target.files?.[0] || null})} />
  <p className="badge">Images ≤ 10MB. GIFs/videos ≤ 100MB (large GIFs upload as video).</p>
        {videoForm.thumbnail instanceof File && (
          <div className="preview"><img src={URL.createObjectURL(videoForm.thumbnail)} alt="thumb preview" /></div>
        )}
        <div className="flex">
          <button className="button" type="submit" disabled={videoSaving}>{videoEdit ? (videoSaving ? 'Saving…' : 'Save update') : (videoSaving ? 'Saving…' : 'Create')}</button>
          {videoEdit && <button className="button" type="button" onClick={()=>{ setVideoEdit(null); setVideoForm({ title: '', description: '', category: 'narrative', videoUrl: '', thumbnail: null, featured: [] }); }}>Cancel</button>}
          {flash.kind==='video' && flash.type==='success' && <span className="badge success">Saved</span>}
          {flash.kind==='video' && flash.type==='error' && <span className="badge">{flash.msg || 'Error'}</span>}
        </div>
      </form>

      <h3>Videos ({videos.length})</h3>
      <div className="row" style={{marginBottom:8}}>
        <select className="select" value={videoSort} onChange={e=>setVideoSort(e.target.value)}>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Title</th><th>Category</th><th>Thumb</th><th></th></tr></thead>
        <tbody>
          {videosSorted.length === 0 && (
            <tr><td colSpan={5}><span className="badge">No items yet</span></td></tr>
          )}
          {videosSorted.map(v => (
            <tr key={v.id}>
              <td>{v.id}</td>
              <td>{v.title}</td>
              <td><span className="badge">{v.category || '-'}</span></td>
              <td>{v.thumbnail ? <a href={v.thumbnail} target="_blank" rel="noreferrer">open</a> : '-'}</td>
              <td>
                <div className="flex">
                  <button className="button" type="button" onClick={()=>{ setVideoEdit(v.id); setVideoForm({ title: v.title||'', description: v.description||'', category: v.category||'narrative', videoUrl: v.videoUrl||'', thumbnail: v.thumbnail||null, featured: Array.isArray(v.features) ? v.features.map(f => (f.characterId || f.character?.id)).filter(Boolean) : [] }); setActiveTab(0); }}>Edit</button>
                  <button className="button" type="button" onClick={()=>remove('videos', v.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const CharactersTab = (
    <div>
      <h3>Create character</h3>
      <form className="form" onSubmit={createCharacter}>
        <input required className="input" placeholder="Name" value={charForm.name} onChange={e=>setCharForm({...charForm, name: e.target.value})} />
        <div className="row">
          <select className="select" value={charForm.type} onChange={e=>setCharForm({...charForm, type: e.target.value})}>
            <option value="human">human</option>
            <option value="3d">3d</option>
            <option value="anime">anime</option>
            <option value="impuppet">impuppet</option>
          </select>
        </div>
        <textarea className="textarea" placeholder="Description" value={charForm.description} onChange={e=>setCharForm({...charForm, description: e.target.value})} />
        <input className="input" type="file" onChange={e=>setCharForm({...charForm, image: e.target.files?.[0] || null})} />
        {charForm.image instanceof File && (
          <div className="preview"><img src={URL.createObjectURL(charForm.image)} alt="image preview" /></div>
        )}
        <div className="flex">
          <button className="button" type="submit" disabled={charSaving}>{charEdit ? (charSaving ? 'Saving…' : 'Save update') : (charSaving ? 'Saving…' : 'Create')}</button>
          {charEdit && <button className="button" type="button" onClick={()=>{ setCharEdit(null); setCharForm({ name: '', type: 'human', description: '', image: null }); }}>Cancel</button>}
          {flash.kind==='character' && flash.type==='success' && <span className="badge success">Saved</span>}
          {flash.kind==='character' && flash.type==='error' && <span className="badge">{flash.msg || 'Error'}</span>}
        </div>
      </form>

      <h3>Characters ({characters.length})</h3>
      <div className="row" style={{marginBottom:8}}>
        <select className="select" value={charSort} onChange={e=>setCharSort(e.target.value)}>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="title">Name A–Z</option>
        </select>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Name</th><th>Type</th><th>Image</th><th></th></tr></thead>
        <tbody>
          {charactersSorted.length === 0 && (
            <tr><td colSpan={5}><span className="badge">No items yet</span></td></tr>
          )}
          {charactersSorted.map(c => (
            <tr key={c.id}>
              <td>{c.id}</td>
              <td>{c.name}</td>
              <td><span className="badge">{c.type || '-'}</span></td>
              <td>{c.imageUrl ? <a href={c.imageUrl} target="_blank" rel="noreferrer">open</a> : '-'}</td>
              <td>
                <div className="flex">
                  <button className="button" type="button" onClick={()=>{ setCharEdit(c.id); setCharForm({ name: c.name||'', type: c.type||'human', description: c.description||'', image: c.imageUrl||null }); setActiveTab(1); }}>Edit</button>
                  <button className="button" type="button" onClick={()=>remove('characters', c.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const GIFsTab = (
    <div>
      <h3>Create GIF or reaction</h3>
      <form className="form" onSubmit={createGif}>
        <input required className="input" placeholder="Label" value={gifForm.label} onChange={e=>setGifForm({...gifForm, label: e.target.value})} />
        <div className="row">
          <input className="input" placeholder="Emotion" value={gifForm.emotion} onChange={e=>setGifForm({...gifForm, emotion: e.target.value})} />
            <input className="input" type="file" onChange={e=>setGifForm({...gifForm, image: e.target.files?.[0] || null})} />
            <input className="input" type="file" onChange={e=>setGifForm({...gifForm, gif: e.target.files?.[0] || null})} />
        </div>
        <p className="badge">Images ≤ 10MB. GIFs/videos ≤ 100MB (large GIFs upload as video).</p>
        <label className="muted" style={{ marginTop: 8 }}>Tags</label>
        <div className="row">
          <input
            className="input"
            placeholder="type a tag and press Enter"
            value={gifTagInput}
            onChange={e=>setGifTagInput(e.target.value)}
            onKeyDown={e=>{
              if (e.key === 'Enter') {
                e.preventDefault();
                const t = (gifTagInput||'').trim().toLowerCase();
                if (t && !gifForm.tags.includes(t)) setGifForm({ ...gifForm, tags: [...gifForm.tags, t] });
                setGifTagInput('');
              }
            }}
          />
        </div>
        {gifForm.tags?.length > 0 && (
          <div className="chips" style={{ marginTop: 6 }}>
            {gifForm.tags.map(t => (
              <span key={t} className="chip is-active">
                {t}
                <span className="x" onClick={()=>setGifForm({ ...gifForm, tags: gifForm.tags.filter(x => x !== t) })}>×</span>
              </span>
            ))}
          </div>
        )}
        <label className="muted" style={{ marginTop: 8 }}>Featured characters</label>
        <div className="row">
          <select
            className="select"
            onChange={e => {
              const id = Number(e.target.value);
              if (!id) return;
              if (!gifForm.featured.includes(id)) {
                setGifForm({ ...gifForm, featured: [...gifForm.featured, id] });
              }
              e.target.value = '';
            }}
          >
            <option value="">Add character…</option>
            {characters.map(c => (
              <option key={c.id} value={c.id}>
                {c.name}{c.type ? ` (${c.type})` : ''}
              </option>
            ))}
          </select>
        </div>
        {gifForm.featured?.length > 0 && (
          <div style={{ display: 'grid', gap: 8, marginTop: 8 }}>
            {gifForm.featured.map((id) => {
              const c = characters.find(x => x.id === id);
              return (
                <div key={id} className="feature-row" style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                  {c?.imageUrl
                    ? <img src={c.imageUrl} alt="" className="square" style={{ width: 28, height: 28, borderRadius: 6 }} />
                    : <span className="badge">no img</span>}
                  <span style={{ minWidth: 160 }}>{c ? `${c.name}${c.type ? ` (${c.type})` : ''}` : `Character ${id}`}</span>
                  <button className="button" type="button" onClick={() => {
                    setGifForm({ ...gifForm, featured: gifForm.featured.filter(x => x !== id) });
                  }}>Remove</button>
                </div>
              );
            })}
          </div>
        )}
          <div className="flex">
            {gifForm.image instanceof File && (
              <div className="preview"><img src={URL.createObjectURL(gifForm.image)} alt="image preview" /></div>
            )}
            {gifForm.gif instanceof File && (
              <div className="preview"><video src={URL.createObjectURL(gifForm.gif)} controls muted /></div>
            )}
          </div>
        <div className="flex">
          <button className="button" type="submit" disabled={gifSaving}>{gifEdit ? (gifSaving ? 'Saving…' : 'Save update') : (gifSaving ? 'Saving…' : 'Create')}</button>
          {gifEdit && <button className="button" type="button" onClick={()=>{ setGifEdit(null); setGifForm({ label: '', emotion: '', image: null, gif: null, tags: [], featured: [] }); setGifTagInput(''); }}>Cancel</button>}
          {flash.kind==='gif' && flash.type==='success' && <span className="badge success">Saved</span>}
          {flash.kind==='gif' && flash.type==='error' && <span className="badge">{flash.msg || 'Error'}</span>}
        </div>
      </form>

      <h3>GIFs ({reactions.length})</h3>
      <div className="row" style={{marginBottom:8}}>
        <select className="select" value={gifSort} onChange={e=>setGifSort(e.target.value)}>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="title">Label A–Z</option>
        </select>
        <input className="input" placeholder="Emotion filter" value={gifFilter} onChange={e=>setGifFilter(e.target.value)} />
      </div>
      <table>
        <thead><tr><th>ID</th><th>Label</th><th>Emotion</th><th>Asset</th><th></th></tr></thead>
        <tbody>
          {gifsSorted.length === 0 && (
            <tr><td colSpan={5}><span className="badge">No items yet</span></td></tr>
          )}
          {gifsSorted.map(x => (
            <tr key={x.id}>
              <td>{x.id}</td>
              <td>{x.label}</td>
              <td><span className="badge">{x.emotion || '-'}</span></td>
              <td>{x.imageUrl || x.gifUrl ? <a href={x.imageUrl || x.gifUrl} target="_blank" rel="noreferrer">open</a> : '-'}</td>
              <td>
                <div className="flex">
                  <button className="button" type="button" onClick={()=>{ 
                    setGifEdit(x.id);
                    let parsedTags = [];
                    try { parsedTags = Array.isArray(x.tags) ? x.tags : (typeof x.tags === 'string' ? JSON.parse(x.tags||'[]') : []); } catch {}
                    const featuredIds = Array.isArray(x.features) ? x.features.map(f => (f.characterId || f.character?.id)).filter(Boolean) : [];
                    setGifForm({ label: x.label||'', emotion: x.emotion||'', image: x.imageUrl||null, gif: x.gifUrl||null, tags: parsedTags, featured: featuredIds });
                    setGifTagInput('');
                    setActiveTab(2);
                  }}>Edit</button>
                  <button className="button" type="button" onClick={()=>remove('reactions', x.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const SponsoredTab = (
    <div>
      <h3>Create sponsored post</h3>
      <form className="form" onSubmit={createSponsored}>
        <input required className="input" placeholder="Brand" value={sponForm.brand} onChange={e=>setSponForm({...sponForm, brand: e.target.value})} />
        <input required className="input" placeholder="Title" value={sponForm.title} onChange={e=>setSponForm({...sponForm, title: e.target.value})} />
        <textarea className="textarea" placeholder="Description" value={sponForm.description} onChange={e=>setSponForm({...sponForm, description: e.target.value})} />
        <div className="row">
          <input className="input" placeholder="Tweet URL" value={sponForm.tweetUrl} onChange={e=>setSponForm({...sponForm, tweetUrl: e.target.value})} />
          <input className="input" type="file" onChange={e=>setSponForm({...sponForm, image: e.target.files?.[0] || null})} />
        </div>
        {sponForm.image instanceof File && (
          <div className="preview"><img src={URL.createObjectURL(sponForm.image)} alt="image preview" /></div>
        )}
        <div className="row">
          <input className="input" type="number" placeholder="Impressions" value={sponForm.impressions} onChange={e=>setSponForm({...sponForm, impressions: e.target.value})} />
          <input className="input" type="number" placeholder="Likes" value={sponForm.likes} onChange={e=>setSponForm({...sponForm, likes: e.target.value})} />
          <input className="input" type="number" placeholder="Retweets" value={sponForm.retweets} onChange={e=>setSponForm({...sponForm, retweets: e.target.value})} />
          <input className="input" type="number" placeholder="Replies" value={sponForm.replies} onChange={e=>setSponForm({...sponForm, replies: e.target.value})} />
        </div>
        <div className="flex">
          <button className="button" type="submit" disabled={sponSaving}>{sponEdit ? (sponSaving ? 'Saving…' : 'Save update') : (sponSaving ? 'Saving…' : 'Create')}</button>
          {sponEdit && <button className="button" type="button" onClick={()=>{ setSponEdit(null); setSponForm({ brand: '', title: '', description: '', impressions: 0, likes: 0, retweets: 0, replies: 0, image: null, tweetUrl: '' }); }}>Cancel</button>}
          {flash.kind==='sponsored' && flash.type==='success' && <span className="badge success">Saved</span>}
          {flash.kind==='sponsored' && flash.type==='error' && <span className="badge">{flash.msg || 'Error'}</span>}
        </div>
        <p className="badge">Stats are entered manually and shown with an “as of” date.</p>
      </form>

      {sponForm.tweetUrl && /^https?:\/\/([^/]*twitter|x)\.com\/.+/.test(sponForm.tweetUrl) && (
        <div className="preview"><TweetEmbed url={sponForm.tweetUrl} /></div>
      )}

      <h3>Sponsored ({sponsored.length})</h3>
      <div className="row" style={{marginBottom:8}}>
        <select className="select" value={sponSort} onChange={e=>setSponSort(e.target.value)}>
          <option value="new">Newest</option>
          <option value="old">Oldest</option>
          <option value="title">Title A–Z</option>
        </select>
      </div>
      <table>
        <thead><tr><th>ID</th><th>Brand</th><th>Title</th><th>Tweet</th><th>Image</th><th></th></tr></thead>
        <tbody>
          {sponsoredSorted.length === 0 && (
            <tr><td colSpan={6}><span className="badge">No items yet</span></td></tr>
          )}
          {sponsoredSorted.map(x => (
            <tr key={x.id}>
              <td>{x.id}</td>
              <td>{x.brand}</td>
              <td>{x.title}</td>
              <td>{x.tweetUrl ? <a href={x.tweetUrl} target="_blank" rel="noreferrer">open</a> : '-'}</td>
              <td>{x.imageUrl ? <a href={x.imageUrl} target="_blank" rel="noreferrer">open</a> : '-'}</td>
              <td>
                <div className="flex">
                  <button className="button" type="button" onClick={()=>{ setSponEdit(x.id); setSponForm({ brand: x.brand||'', title: x.title||'', description: x.description||'', impressions: x.impressions||0, likes: x.likes||0, retweets: x.retweets||0, replies: x.replies||0, image: x.imageUrl||null, tweetUrl: x.tweetUrl||'' }); setActiveTab(3); }}>Edit</button>
                  <button className="button" type="button" onClick={()=>remove('sponsored', x.id)}>Delete</button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );

  const tabs = [
    { label: 'Videos', content: VideosTab },
    { label: 'Characters', content: CharactersTab },
    { label: 'GIFs', content: GIFsTab },
    { label: 'Sponsored', content: SponsoredTab },
  ];

  return (
    <div>
      <h2>Admin</h2>
      <p className="badge">Signed in as {me?.username}</p>
      <Tabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
    </div>
  );
}
