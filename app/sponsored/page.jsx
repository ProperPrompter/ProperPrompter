
'use client';
import { useEffect, useState } from 'react';
import TweetEmbed from '@/components/TweetEmbed.jsx';
import Modal from '@/components/Modal.jsx';

export default function SponsoredPage() {
  const [items, setItems] = useState([]);
  const [open, setOpen] = useState({ id: null, url: '' });

  useEffect(() => {
    fetch('/api/sponsored', { cache: 'no-store' }).then(r => r.json()).then(setItems);
  }, []);

  return (
    <div>
      <h2>Sponsored</h2>
      <div className="grid">
        {items.map(x => {
          const asOf = new Date(x.updatedAt || x.createdAt).toLocaleDateString();
          return (
            <div className="card" key={x.id}>
              {x.imageUrl && <img src={x.imageUrl} alt={x.title} />}
              <div className="pad">
                <h3>{x.brand} - {x.title}</h3>
                {x.description && <p>{x.description}</p>}
                <p className="badge">impressions {x.impressions} • likes {x.likes} • retweets {x.retweets} • replies {x.replies}</p>
                {x.tweetUrl && (
                  <>
                    <button className="button" type="button" onClick={()=>setOpen({ id: x.id, url: x.tweetUrl })}>View post</button>
                    <div><small className="muted">stats as of {asOf}</small></div>
                  </>
                )}
              </div>
            </div>
          );
        })}
      </div>
      <Modal open={!!open.id} onClose={()=>setOpen({ id: null, url: '' })}>
        {open.url ? (
          <div className="tweet-embed-shell">
            <TweetEmbed url={open.url} width={560} />
            <p className="muted" style={{ marginTop: 8, textAlign: 'center' }}>
              <a href={open.url} target="_blank" rel="noreferrer">Open on X</a>
            </p>
          </div>
        ) : null}
      </Modal>
    </div>
  );
}
