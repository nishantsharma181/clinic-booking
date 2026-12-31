import { useEffect, useState } from 'react';
import { api } from './api.js';
import { dailyReport } from './pdf.js';
import { day } from './data.js';

export function RxQueue() {
  const [items, setItems] = useState([]);
  const [image, setImage] = useState('');
  const [error, setError] = useState('');
  const load = () => api('/rx').then(setItems).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  const view = id => api(`/rx/${id}/image`).then(d => setImage(d.image)).catch(e => setError(e.message));
  function decide(id, status) {
    const reply = window.prompt('Message for the patient (optional)', status === 'approved' ? 'We will call you to confirm.' : 'Photo is not clear.');
    if (reply !== null) api(`/rx/${id}`, { method: 'PATCH', body: { status, reply } }).then(load).catch(e => setError(e.message));
  }
  return (
    <>
      <h2 className="gap">Uploaded Prescriptions</h2>
      {error && <p className="note error">{error}</p>}
      {items.length === 0 && <p className="card center gap">No prescriptions yet.</p>}
      {items.map(r => (
        <div className="card row" key={r._id}>
          <div><h3>{r.user?.name}</h3><p>{r.user?.phone} {r.note && `· ${r.note}`}</p></div>
          <div className="actions wrap-row">
            <span className={`badge ${r.status === 'approved' ? 'confirmed' : r.status === 'rejected' ? 'cancelled' : 'pending'}`}>{r.status}</span>
            <button className="btn outline" onClick={() => view(r._id)}>View photo</button>
            {r.status === 'pending' && <>
              <button className="btn" onClick={() => decide(r._id, 'approved')}>Approve</button>
              <button className="btn outline danger" onClick={() => decide(r._id, 'rejected')}>Reject</button>
            </>}
          </div>
        </div>
      ))}
      {image && (
        <div className="popup" role="dialog" aria-label="Prescription photo">
          <div className="card center stack"><img src={image} alt="Prescription" className="rx-img" /><button type="button" className="text" onClick={() => setImage('')}>Close</button></div>
        </div>
      )}
    </>
  );
}

export function Articles() {
  const [items, setItems] = useState([]);
  const [form, setForm] = useState({ title: '', body: '' });
  const [error, setError] = useState('');
  const load = () => api('/articles').then(setItems).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);
  async function add(e) {
    e.preventDefault();
    try { await api('/articles', { method: 'POST', body: form }); setForm({ title: '', body: '' }); load(); }
    catch (x) { setError(x.message); }
  }
  return (
    <>
      <h2 className="gap">Health Blog</h2>
      {error && <p className="note error">{error}</p>}
      <form className="card stack" onSubmit={add}>
        <input aria-label="Article title" placeholder="Title" maxLength={100} required value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
        <textarea aria-label="Article text" placeholder="Write the article" rows="5" maxLength={3000} required value={form.body} onChange={e => setForm({ ...form, body: e.target.value })} />
        <button className="btn">Publish</button>
      </form>
      {items.map(a => (
        <div className="card row" key={a._id}>
          <h3>{a.title}</h3>
          <button className="btn outline danger" onClick={() => window.confirm('Delete this article?') && api(`/articles/${a._id}`, { method: 'DELETE' }).then(load)}>Delete</button>
        </div>
      ))}
    </>
  );
}

export function DailyReport({ appointments }) {
  const [date, setDate] = useState(() => day(0));
  const [error, setError] = useState('');
  const download = () => api('/orders').then(orders => dailyReport(date, appointments, orders)).catch(e => setError(e.message));
  return (
    <div className="card stack gap">
      <h3>Daily Report</h3>
      <div className="actions wrap-row">
        <input className="grow" type="date" aria-label="Report date" value={date} onChange={e => setDate(e.target.value)} />
        <button type="button" className="btn" disabled={!date} onClick={download}>Download PDF</button>
      </div>
      {error && <p className="note error">{error}</p>}
    </div>
  );
}
