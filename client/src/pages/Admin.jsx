import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Toast } from '../extras.jsx';
import { Alerts } from '../widgets.jsx';

const empty = { name: '', description: '', price: '' };

export default function Admin() {
  const [items, setItems] = useState([]);
  const [services, setServices] = useState([]);
  const [medicines, setMedicines] = useState([]);
  const [form, setForm] = useState(empty);
  const [search, setSearch] = useState('');
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  const load = () => Promise.all([api('/appointments'), api('/services'), api('/inventory')])
    .then(([a, s, m]) => { setItems(a); setServices(s); setMedicines(m); })
    .catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(path, options) {
    setError('');
    try {
      await api(path, options);
      await load();
      setToast(`Saved at ${new Date().toLocaleTimeString()}`);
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

  const dates = [...new Set(items.filter(a => a.status !== 'cancelled').map(a => a.date))].sort().slice(-7);
  const perDay = dates.map(d => [d, items.filter(a => a.date === d && a.status !== 'cancelled').length]);
  const max = Math.max(1, ...perDay.map(([, n]) => n));
  const fees = items.filter(a => ['confirmed', 'completed'].includes(a.status)).reduce((sum, a) => sum + a.price, 0);
  const shown = items.filter(a => (a.user?.name || '').toLowerCase().includes(search.toLowerCase()));

  return (
    <section className="wrap">
      <h2>Admin Dashboard</h2>
      {error && <p className="note error">{error}</p>}

      <Alerts items={medicines} />

      <div className="grid stats">
        {['pending', 'confirmed', 'completed', 'cancelled'].map(s => (
          <div className="card center" key={s}><strong>{count(s)}</strong><span className={`badge ${s}`}>{s}</span></div>
        ))}
      </div>

      <div className="card stats">
        <h3>Bookings by date</h3>
        <div className="bars">
          {perDay.map(([d, n]) => <div key={d}><b>{n}</b><i style={{ height: `${(n / max) * 100}px` }} /><small>{d.slice(5)}</small></div>)}
        </div>
        <p>Fees of confirmed and completed bookings: ₹{fees}</p>
      </div>

      <input className="search" placeholder="Search patient name" aria-label="Search patient" value={search} onChange={e => setSearch(e.target.value)} />
      <div className="card table">
        <table>
          <thead><tr><th>Patient</th><th>Service</th><th>Date</th><th>Time</th><th>Status</th><th>Action</th></tr></thead>
          <tbody>
            {shown.map(a => (
              <tr key={a._id}>
                <td>{a.user?.name}<small>{a.user?.email}</small></td>
                <td>{a.serviceName}<small>{a.doctorName}</small></td>
                <td>{a.date}</td>
                <td>{a.slot}</td>
                <td><span className={`badge ${a.status}`}>{a.status}</span></td>
                <td className="actions">
                  {a.status === 'pending' && <button className="btn" onClick={() => setStatus(a._id, 'confirmed')}>Confirm</button>}
                  {['pending', 'confirmed'].includes(a.status) && <button className="btn outline danger" onClick={() => setStatus(a._id, 'cancelled')}>Cancel</button>}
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
          <button className="btn outline" onClick={() => { const price = window.prompt('New price ₹', s.price); if (price) run(`/services/${s._id}`, { method: 'PATCH', body: { price: Number(price) } }); }}>Edit price</button>
          <button className="btn outline danger" onClick={() => window.confirm('Delete this service?') && run(`/services/${s._id}`, { method: 'DELETE' })}>Delete</button>
        </div>
      ))}
      <Toast text={toast} />
    </section>
  );
}
