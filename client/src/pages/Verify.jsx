import { useEffect, useState } from 'react';
import { api } from '../api.js';

export default function Verify({ id }) {
  const [a, setA] = useState(null);
  const [error, setError] = useState('');
  useEffect(() => { api(`/appointments/check/${id}`).then(setA).catch(e => setError(e.message)); }, [id]);
  return (
    <section className="wrap medium">
      <h2>Booking Check</h2>
      {error && <p className="note error">{error}</p>}
      {!a && !error && <p className="muted center">Loading...</p>}
      {a && (
        <div className="card center stack">
          <span className={`badge ${a.status}`}>{a.status}</span>
          <div className="token big"><small>Token</small><b>{a.token}</b></div>
          <h3>{a.patientName || a.user?.name}</h3>
          <p>{a.doctorName} · {a.serviceName}</p>
          <p>{a.date} at {a.slot} · ₹{a.price}</p>
        </div>
      )}
    </section>
  );
}
