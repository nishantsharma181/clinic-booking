import { useEffect, useState } from 'react';
import { api } from '../api.js';

// Waiting room ki TV ke liye: har 15 second me taza
export default function Display() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => {
    const load = () => api('/queue').then(d => { setItems(d); setError(''); }).catch(e => setError(e.message));
    load();
    const timer = setInterval(load, 15000);
    return () => clearInterval(timer);
  }, []);
  return (
    <section className="wrap">
      <h2>Token Display</h2>
      {error && <p className="note error">{error}</p>}
      {items?.length === 0 && <p className="card center">No patients in the queue right now.</p>}
      <div className="grid">
        {items?.map(d => (
          <div className="card center board" key={d.name}>
            <h3>{d.name}</h3><p>{d.specialty}</p>
            <b>{d.next || '—'}</b><p>Next token</p>
            <small>{`Last seen: ${d.seen || '—'} · Waiting: ${d.waiting}`}</small>
          </div>
        ))}
      </div>
      <p className="center gap"><button type="button" className="btn outline" onClick={() => document.documentElement.requestFullscreen?.()}>Full screen</button></p>
    </section>
  );
}
