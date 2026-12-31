import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Blog() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/articles').then(setItems).catch(e => setError(e.message)); }, []);
  return (
    <section className="wrap medium">
      <h2>Health Blog</h2>
      {error && <p className="note error">{error}</p>}
      {!items && !error && <p className="muted center">Loading...</p>}
      {items?.length === 0 && <p className="card center">No articles yet. The clinic will add them soon.</p>}
      {items?.map(a => (
        <article className="card gap" key={a._id}>
          <h3>{a.title}</h3>
          <small>{a.createdAt.slice(0, 10)}</small>
          <p className="pre">{a.body}</p>
        </article>
      ))}
    </section>
  );
}
