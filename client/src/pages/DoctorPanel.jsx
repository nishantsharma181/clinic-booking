import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { prescriptionPdf } from '../pdf.js';
import { WeekOff } from '../weekoff.jsx';

const today = () => new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10);
const age = dob => dob ? `${Math.floor((Date.now() - new Date(dob)) / 31557600000)} yrs` : '';

export default function DoctorPanel({ user }) {
  const [items, setItems] = useState(null);
  const [writing, setWriting] = useState('');
  const [form, setForm] = useState({ diagnosis: '', medicines: '', advice: '' });
  const [only, setOnly] = useState('today');
  const [error, setError] = useState('');
  const load = () => api('/doctor/appointments').then(setItems).catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  const [leaves, setLeaves] = useState([]);
  const [leaveDate, setLeaveDate] = useState('');
  const [leaveNote, setLeaveNote] = useState('');
  useEffect(() => { api('/doctor/leaves').then(setLeaves).catch(() => {}); }, []);
  async function leave(method, date) {
    setError('');
    try {
      const data = await api(method === 'POST' ? '/doctor/leaves' : `/doctor/leaves/${date}`, { method, body: method === 'POST' ? { date } : undefined });
      setLeaves(data.leaves);
      setLeaveNote(data.booked ? `${data.booked} booking(s) already exist on ${date}. Please call those patients or cancel them.` : '');
      setLeaveDate('');
    } catch (e) { setError(e.message); }
  }

  async function run(path, method, body) {
    setError('');
    try { await api(`/doctor/appointments/${path}`, { method, body }); await load(); return true; }
    catch (e) { setError(e.message); return false; }
  }
  async function save(e) {
    e.preventDefault();
    if (await run(`${writing}/prescription`, 'POST', form)) setWriting('');
  }
  function start(a) {
    const p = a.prescription || {};
    setWriting(a._id);
    setForm({ diagnosis: p.diagnosis || '', medicines: p.medicines || '', advice: p.advice || '' });
  }
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });

  const all = items || [];
  const todays = all.filter(a => a.date === today() && a.status !== 'cancelled');
  const shown = only === 'today' ? todays : all;

  return (
    <section className="wrap medium">
      <h2>Doctor Dashboard</h2>
      <p className="center muted"><span>Welcome,</span> {user.name}</p>
      {error && <p className="note error">{error}</p>}
      <div className="grid stats">
        {[["Today's patients", todays.length], ['Waiting for confirm', all.filter(a => a.status === 'pending').length], ['Completed', all.filter(a => a.status === 'completed').length]]
          .map(([label, n]) => <div className="card center" key={label}><strong>{n}</strong><p>{label}</p></div>)}
      </div>
      <div className="tabs stats">
        {[['today', 'Today'], ['all', 'All']].map(([id, label]) => <button type="button" key={id} className={only === id ? 'choice selected' : 'choice'} onClick={() => setOnly(id)}>{label}</button>)}
      </div>
      {!items && !error && <p className="muted center">Loading...</p>}
      {items && shown.length === 0 && <p className="card center">No appointments.</p>}
      {shown.map(a => (
        <article className="card gap" key={a._id}>
          <div className="row">
            <div>
              <h3>{a.patientName || a.user?.name || 'Patient'} <small>{a.patientName ? `${a.patientAge} yrs · ${a.patientRelation} of ${a.user?.name}` : age(a.user?.dob)}</small></h3>
              <p>{a.date} at {a.slot} · {a.serviceName}</p>
              {a.user?.phone && <p><a href={`tel:${a.user.phone}`}>{a.user.phone}</a></p>}
            </div>
            <div className="actions wrap-row">
              <span className={`badge ${a.status}`}>{a.status}</span>
              {a.status === 'pending' && <button className="btn" onClick={() => run(a._id, 'PATCH', { status: 'confirmed' })}>Confirm</button>}
              {['confirmed', 'completed'].includes(a.status) && a.date <= today() && <button className="btn" onClick={() => start(a)}>{a.status === 'completed' ? 'Edit prescription' : 'Write prescription'}</button>}
              {a.status === 'completed' && <button className="btn outline" onClick={() => prescriptionPdf(a, a.patientName || a.user?.name)}>PDF</button>}
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline danger" onClick={() => window.confirm('Cancel this appointment?') && run(a._id, 'PATCH', { status: 'cancelled' })}>Cancel</button>}
            </div>
          </div>
          {writing === a._id && (
            <form className="stack" onSubmit={save}>
              <label>Diagnosis<input maxLength={300} {...field('diagnosis')} /></label>
              <label>Medicines (one per line)<textarea rows="4" maxLength={1000} required {...field('medicines')} /></label>
              <label>Advice<input maxLength={500} {...field('advice')} /></label>
              <div className="actions"><button className="btn">Save and complete</button><button type="button" className="text" onClick={() => setWriting('')}>Close</button></div>
            </form>
          )}
        </article>
      ))}
      <WeekOff />
      <div className="card stack gap">
        <h3>My leave days</h3>
        <p>Patients cannot book you on these dates.</p>
        <form className="actions wrap-row" onSubmit={e => { e.preventDefault(); leave('POST', leaveDate); }}>
          <input className="grow" type="date" aria-label="Leave date" min={today()} required value={leaveDate} onChange={e => setLeaveDate(e.target.value)} />
          <button className="btn">Add leave</button>
        </form>
        {leaveNote && <p className="note error">{leaveNote}</p>}
        <div className="chips start">{leaves.map(d => <button type="button" className="choice" key={d} onClick={() => leave('DELETE', d)} title="Remove">{d} ✕</button>)}</div>
      </div>
    </section>
  );
}
