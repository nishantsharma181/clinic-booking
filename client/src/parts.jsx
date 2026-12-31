import { useEffect, useState } from 'react';
import { api } from './api.js';
import { Stars } from './extras.jsx';
import { SPECIALITIES, specialityOf } from './data.js';
import { Calendar, Pill } from './icons.jsx';

// Sample doctor: public/photos/doctor<n>.jpg; asli doctor: photo link ya public/doctors/<surname>.jpg
export function DocPhoto({ d, big }) {
  const n = SPECIALITIES.findIndex(s => s.doctor === d.specialty) + 1;
  const surname = d.name.trim().split(/\s+/).pop().toLowerCase();
  const src = d.photo || (/sample/i.test(d.name) && n ? `/photos/doctor${n}.jpg` : `/doctors/${surname}.jpg`);
  const [failed, setFailed] = useState('');
  const initials = d.name.replace(/^Dr\.?\s*/i, '').replace(/sample\s*/i, '').split(/\s+/).map(w => w[0]).join('').slice(0, 2).toUpperCase();
  return (
    <div className={big ? 'photo big' : 'photo'} style={{ '--tone': specialityOf(d)?.tone || '#007ba7' }}>
      {failed === src ? <span aria-hidden="true">{initials}</span> : <img src={src} alt={`${d.name} (photo)`} onError={() => setFailed(src)} />}
    </div>
  );
}

export const Availability = ({ d }) => d.nextSlot
  ? <span className="avail">{`● Available today ${d.nextSlot}`}</span>
  : <span className="avail off">● No slot today</span>;

export const bookDoctor = id => sessionStorage.setItem('doctor', id);

export function DoctorCard({ d, children }) {
  return (
    <article className="card doc">
      <DocPhoto d={d} />
      <div className="doc-body">
        <Availability d={d} />
        <h3><a href={`#dr/${d._id}`}>{d.name}</a></h3>
        <p>{d.specialty} · {d.experience} years</p>
        <p>{d.ratings ? <><Stars n={d.stars} /> {d.stars} ({d.ratings})</> : <small>No ratings yet</small>}</p>
        <p><strong>₹{d.fee}</strong> <small>consultation</small></p>
        <div className="actions">
          <a className="btn" href="#book" onClick={() => bookDoctor(d._id)}>Book</a>
          <a className="btn outline" href={`#dr/${d._id}`}>Profile</a>
          {children}
        </div>
      </div>
    </article>
  );
}

export function useDoctors() {
  const [doctors, setDoctors] = useState(null);
  const [error, setError] = useState('');
  const load = () => api('/doctors').then(setDoctors).catch(e => { setError(e.message); setDoctors([]); });
  useEffect(() => { load(); }, []);
  return { doctors, error, load, setError };
}

export function CallBack({ topic = '' }) {
  const [form, setForm] = useState({ name: '', phone: '', topic });
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const field = key => ({ value: form[key], onChange: e => setForm({ ...form, [key]: e.target.value }) });
  async function send(e) {
    e.preventDefault();
    setBusy(true);
    try {
      const data = await api('/callbacks', { method: 'POST', body: form });
      setNote({ type: 'success', text: data.message });
      setForm({ name: '', phone: '', topic });
    } catch (err) { setNote({ type: 'error', text: err.message }); }
    setBusy(false);
  }
  return (
    <form className="card stack callback" onSubmit={send}>
      <h3>Request a call back</h3>
      <input aria-label="Your name" placeholder="Your name" maxLength={60} required {...field('name')} />
      <input aria-label="Phone number" placeholder="10-digit phone" pattern="\d{10}" inputMode="numeric" maxLength={10} required {...field('phone')} />
      <select aria-label="Speciality" {...field('topic')}>
        <option value="">Any speciality</option>
        {SPECIALITIES.map(s => <option key={s.slug} value={s.name}>{s.name}</option>)}
        <option value="Health Checkup">Health Checkup</option>
      </select>
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      <button className="btn big" disabled={busy}>{busy ? 'Sending...' : 'Call me back'}</button>
    </form>
  );
}

// Ek jagah se doctor, speciality, package aur dawa dhoondho
export function SearchBox({ onClose }) {
  const [q, setQ] = useState('');
  const [data, setData] = useState({ doctors: [], medicines: [], services: [] });
  useEffect(() => {
    for (const key of ['doctors', 'medicines', 'services']) api(`/${key}`).then(list => setData(d => ({ ...d, [key]: list }))).catch(() => {});
    const esc = e => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', esc);
    return () => window.removeEventListener('keydown', esc);
  }, []);
  const text = q.trim().toLowerCase();
  const has = value => value.toLowerCase().includes(text);
  const results = text.length < 2 ? [] : [
    ...SPECIALITIES.filter(s => has(`${s.name} ${s.doctor} ${s.treatments.join(' ')}`)).map(s => [s.Icon, s.name, 'Speciality', `speciality/${s.slug}`]),
    ...data.doctors.filter(d => has(`${d.name} ${d.specialty}`)).map(d => [Calendar, d.name, d.specialty, `dr/${d._id}`]),
    ...data.services.filter(s => s.category === 'package' && has(`${s.name} ${(s.includes || []).join(' ')}`)).map(s => [Calendar, s.name, `Health package · ₹${s.price}`, 'checkup']),
    ...data.medicines.filter(m => has(m.name)).map(m => [Pill, m.name, `Medicine · ₹${m.price}`, 'store']),
  ].slice(0, 8);
  return (
    <div className="popup top" role="dialog" aria-label="Search" onClick={e => e.target === e.currentTarget && onClose()}>
      <div className="card searchbox">
        <input autoFocus aria-label="Search" placeholder="Search doctor, speciality or medicine" value={q} onChange={e => setQ(e.target.value)} />
        {results.map(([Icon, title, sub, to]) => (
          <a href={`#${to}`} key={title + to} onClick={onClose}><span className="icon small-icon"><Icon size={18} /></span><span><b>{title}</b><small>{sub}</small></span></a>
        ))}
        {text.length >= 2 && !results.length && <p>No results. Try another word.</p>}
        <button type="button" className="text" onClick={onClose}>Close</button>
      </div>
    </div>
  );
}
