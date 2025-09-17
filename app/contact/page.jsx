
'use client';
import { useState } from 'react';
export default function ContactPage() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [message, setMessage] = useState('');
  const [sent, setSent] = useState(false);
  async function submit(e) {
    e.preventDefault();
    const res = await fetch('/api/contact', { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, email, message }) });
    if (res.ok) { setSent(true); setName(''); setEmail(''); setMessage(''); }
  }
  return (
    <div>
      <h2>Contact</h2>
      <p className="badge">business@properprompter.com</p>
      <form className="form" onSubmit={submit}>
        <input className="input" placeholder="Your name" value={name} onChange={e=>setName(e.target.value)} />
        <input className="input" placeholder="Your email" value={email} onChange={e=>setEmail(e.target.value)} />
        <textarea className="textarea" placeholder="Message" value={message} onChange={e=>setMessage(e.target.value)} />
        <button className="button" type="submit">Send</button>
      </form>
      {sent && <p className="badge">Thanks. I will reply soon.</p>}
    </div>
  );
}
