
export const dynamic = 'force-dynamic';
async function getData() {
  const base = process.env.NEXT_PUBLIC_SITE_URL || 'http://localhost:3000';
  const res = await fetch(base + '/api/characters', { cache: 'no-store' });
  if (!res.ok) throw new Error('Failed to fetch');
  return res.json();
}
export default async function CharactersPage() {
  const chars = await getData();
  return (
    <div>
      <h2>Characters</h2>
      <div className="grid">
        {chars.map(c => (
          <div className="card" key={c.id}>
            {c.imageUrl && <img src={c.imageUrl} alt={c.name} className="square" style={{ borderRadius: 12 }} />}
            <div className="pad">
              <h3>{c.name}</h3>
              {c.type && <div className="char-type">{c.type}</div>}
              {c.description && <p>{c.description}</p>}
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
