import { useEffect, useState } from 'react';
import { api } from '../api.js';

const empty = { name: '', description: '', price: '' };

export default function Admin() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [form, setForm] = useState(empty);
  const [error, setError] = useState('');
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const load = () => Promise.all([api('/appointments'), api('/services')])
    .then(([a, s]) => { setItems(a); setServices(s); })
    .catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(path, options) {
    setError('');
    try {
      await api(path, options);
      await load();
      return true;
    } catch (e) {
      setError(e.message);
      return false;
    }
  }

  async function addService(e) {
    e.preventDefault();
    const body = { ...form, price: Number(form.price) };
    if (await run('/services', { method: 'POST', body })) setForm(empty);
  }

  const count = status => items.filter(a => a.status === status).length;
  const setStatus = (id, status) => run(`/appointments/${id}/status`, { method: 'PATCH', body: { status } });

  return (
    <section className="wrap">
      <h2>Admin Dashboard</h2>
      {error && <p className="note error">{error}</p>}

      <div className="grid stats">
        {['pending', 'confirmed', 'cancelled'].map(s => (
          <div className="card center" key={s}><strong>{count(s)}</strong><span className={`badge ${s}`}>{s}</span></div>
        ))}
      </div>

      <div className="card table">
        <table>
          <thead><tr><th>Patient</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {items.map(a => (
              <tr key={a._id}>
                <td>{a.user?.name}<small>{a.user?.email}</small></td>
                <td>{a.serviceName}</td>
                <td>{a.date}</td>
                <td>{a.slot}</td>
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                <td className="actions">
                  {a.status === 'pending' && <button className="btn" onClick={() => setStatus(a._id, 'confirmed')}>Confirm</button>}
                  {a.status !== 'cancelled' && <button className="btn outline danger" onClick={() => setStatus(a._id, 'cancelled')}>Cancel</button>}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {items.length === 0 && <p className="muted">No bookings yet.</p>}
      </div>

      <h2>Services</h2>
      <form className="card inline" onSubmit={addService}>
        <input name="name" placeholder="Service name" value={form.name} onChange={change} maxLength={60} required />
        <input name="description" placeholder="Short description" value={form.description} onChange={change} maxLength={200} />
        <input name="price" type="number" min="0" placeholder="Price ₹" value={form.price} onChange={change} required />
        <button className="btn">Add</button>
      </form>
      {services.map(s => (
        <div className="card row" key={s._id}>
          <div><h3>{s.name}</h3><p>₹{s.price}</p></div>
          <button className="btn outline danger" onClick={() => window.confirm('Delete this service?') && run(`/services/${s._id}`, { method: 'DELETE' })}>Delete</button>
        </div>
      ))}
    </section>
  );
}
