import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Scene, Toast } from '../extras.jsx';

export default function MyAppointments() {
  const [items, setItems] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const load = () => api('/appointments/mine').then(setItems).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  async function cancel(id) {
    if (!window.confirm('Cancel this appointment?')) return;
    setError('');
    await api(`/appointments/${id}/cancel`, { method: 'PATCH' }).then(() => setToast('Appointment cancelled')).catch(e => setError(e.message));
    load();
  }

  return (
    <section className="wrap medium">
      <h2>My Appointments</h2>
      {error && <p className="note error">{error}</p>}
      {!items && !error && <p className="muted">Loading...</p>}
      {items?.length === 0 && <div className="card center"><Scene /><p>No appointments yet. <a href="#book">Book one</a></p></div>}
      {items?.map(a => (
        <article className="card row" key={a._id}>
          <div>
            <h3>{a.serviceName}</h3>
            <p>{a.doctorName}</p>
            <p>{a.date} at {a.slot} · ₹{a.price}</p>
          </div>
          <div className="actions">
            <span className={`badge ${a.status}`}>{a.status}</span>
            {a.status !== 'cancelled' && <button className="btn outline danger" onClick={() => cancel(a._id)}>Cancel</button>}
          </div>
        </article>
      ))}
      <Toast text={toast} />
    </section>
  );
}
