import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Package } from './Home.jsx';
import { CallBack } from '../parts.jsx';
import { Skeleton } from '../extras.jsx';

export default function Checkup() {
  const [items, setItems] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api('/services').then(s => setItems(s.filter(x => x.category === 'package'))).catch(e => setError(e.message)); }, []);
  return (
    <section className="wrap">
      <h2>Health Checkup Packages</h2>
      <p className="sub">Sample packages for demonstration. Your doctor can advise which tests you need.</p>
      {error && <p className="note error">{error}</p>}
      {items?.length === 0 && <p className="card center">No packages yet.</p>}
      <div className="grid">
        {!items && !error && <Skeleton />}
        {items?.map(p => <Package p={p} key={p._id} />)}
      </div>
      <div className="medium center-box gap"><CallBack topic="Health Checkup" /></div>
    </section>
  );
}
