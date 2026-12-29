import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Alerts } from '../widgets.jsx';

const blank = { name: '', category: '', price: '', stock: '', expiry: '', rx: false };
const noReport = { email: '', title: '', notes: '' };

export default function Inventory() {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [messages, setMessages] = useState([]);
  const [form, setForm] = useState(blank);
  const [report, setReport] = useState(noReport);
  const [note, setNote] = useState(null);
  const showError = e => setNote({ type: 'error', text: e.message });
  const load = () => Promise.all([api('/inventory'), api('/orders'), api('/enquiries')])
    .then(([i, o, m]) => { setItems(i); setOrders(o); setMessages(m); }).catch(showError);
  useEffect(() => { load(); }, []);

  async function run(path, method, body) {
    setNote(null);
    try { await api(path, { method, body }); await load(); return true; }
    catch (e) { showError(e); return false; }
  }
  async function addMedicine(e) {
    e.preventDefault();
    const body = { ...form, price: Number(form.price), stock: Number(form.stock), category: form.category || undefined };
    if (await run('/medicines', 'POST', body)) setForm(blank);
  }
  async function addReport(e) {
    e.preventDefault();
    if (await run('/reports', 'POST', report)) { setReport(noReport); setNote({ type: 'success', text: 'Report added.' }); }
  }
  function changeStock(id) {
    const add = window.prompt('Add stock (use -5 to reduce):');
    if (add) run(`/medicines/${id}/stock`, 'PATCH', { add: Number(add) });
  }

  const soon = new Date(Date.now() + 60 * 86400000).toISOString().slice(0, 10);
  const stats = [
    ['Medicines', items.length],
    ['Low stock', items.filter(m => m.stock <= (m.lowAt ?? 10)).length],
    ['Expiring in 60 days', items.filter(m => m.expiry <= soon).length],
    ['Pending orders', orders.filter(o => ['placed', 'packed'].includes(o.status)).length],
  ];
  const input = (state, set, key, props) => (
    <input aria-label={props.placeholder || key} value={state[key]} onChange={e => set({ ...state, [key]: e.target.value })} {...props} />
  );

  return (
    <section className="wrap">
      <h2>Inventory Dashboard</h2>
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      <Alerts items={items} />
      <div className="grid stats">
        {stats.map(([label, n]) => <div className="card center" key={label}><strong>{n}</strong><p>{label}</p></div>)}
      </div>

      <form className="card fields" onSubmit={addMedicine}>
        {input(form, setForm, 'name', { placeholder: 'Medicine name', required: true })}
        {input(form, setForm, 'category', { placeholder: 'Category' })}
        {input(form, setForm, 'price', { placeholder: 'Price ₹', type: 'number', min: 0, required: true })}
        {input(form, setForm, 'stock', { placeholder: 'Stock', type: 'number', min: 0, step: 1, required: true })}
        {input(form, setForm, 'expiry', { type: 'date', required: true })}
        <label className="check"><input type="checkbox" checked={form.rx} onChange={e => setForm({ ...form, rx: e.target.checked })} /> Prescription</label>
        <button className="btn">Add Medicine</button>
      </form>

      <div className="card table">
        <table>
          <thead><tr><th>Medicine</th><th>Stock</th><th>Price</th><th>Expiry</th><th>Action</th></tr></thead>
          <tbody>
            {items.map(m => (
              <tr key={m._id}>
                <td>{m.name}<small>{m.category}</small></td>
                <td>{m.stock} {m.stock === 0 ? <span className="badge cancelled">out</span> : m.stock <= (m.lowAt ?? 10) && <span className="badge pending">low</span>}</td>
                <td>₹{m.price}</td>
                <td>{m.expiry} {m.expiry < new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10) ? <span className="badge cancelled">expired</span> : m.expiry <= soon && <span className="badge orange">soon</span>}</td>
                <td>
                  <button className="btn outline" onClick={() => changeStock(m._id)}>Stock</button>
                  <button className="btn outline" onClick={() => { const price = window.prompt('New price ₹', m.price); if (price) run(`/medicines/${m._id}/price`, 'PATCH', { price: Number(price) }); }}>Price</button>
                  <button className="btn outline danger" onClick={() => window.confirm('Delete?') && run(`/medicines/${m._id}`, 'DELETE')}>Delete</button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <h2>Orders</h2>
      {orders.length === 0 && <p className="muted center">No orders yet.</p>}
      {orders.map(o => (
        <article className="card row" key={o._id}>
          <div>
            <h3>{o.user?.name} · ₹{o.total} <small>{o.payment === 'demo' ? 'Demo paid' : 'COD'}</small></h3>
            <p>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
            <p>{o.phone} · {o.address}</p>
            {o.location?.lat != null && <a href={`https://www.google.com/maps?q=${o.location.lat},${o.location.lng}`} target="_blank" rel="noreferrer">Open delivery location</a>}
          </div>
          <div className="actions">
            <span className={`badge ${o.status}`}>{o.status}</span>
            {['placed', 'packed'].includes(o.status) && <>
              {o.status === 'placed' && <button className="btn outline" onClick={() => run(`/orders/${o._id}`, 'PATCH', { status: 'packed' })}>Packed</button>}
              <button className="btn" onClick={() => run(`/orders/${o._id}`, 'PATCH', { status: 'delivered' })}>Delivered</button>
              <button className="btn outline danger" onClick={() => run(`/orders/${o._id}`, 'PATCH', { status: 'cancelled' })}>Cancel</button>
            </>}
          </div>
        </article>
      ))}

      <h2 className="gap">Add Patient Report</h2>
      <form className="card stack" onSubmit={addReport}>
        {input(report, setReport, 'email', { placeholder: 'Patient email', type: 'email', required: true })}
        {input(report, setReport, 'title', { placeholder: 'Report title', maxLength: 100, required: true })}
        {input(report, setReport, 'notes', { placeholder: 'Notes', maxLength: 2000, required: true })}
        <button className="btn">Add Report</button>
      </form>

      <h2 className="gap">Enquiries</h2>
      {messages.length === 0 && <p className="muted center">No messages yet.</p>}
      {messages.map(m => <article className="card gap" key={m._id}><h3>{m.name}</h3><small>{m.email}</small><p>{m.message}</p></article>)}
    </section>
  );
}
