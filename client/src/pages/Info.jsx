import { useState } from 'react';
import { api } from '../api.js';
import { SITE, mapEmbed, directions } from '../site.js';
import { Pin, Phone, Mail, Clock } from '../icons.jsx';

const departments = [
  ['General Medicine', 'Fever, infections and routine health checks.'],
  ['Dental', 'Cleaning, cavities and oral care.'],
  ['Dermatology', 'Skin, hair and allergy concerns.'],
  ['Pharmacy', 'Medicines with cash on delivery.'],
];
const empty = { name: '', email: '', message: '' };

export default function Info() {
  const [form, setForm] = useState(empty);
  const [note, setNote] = useState(null);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function send(e) {
    e.preventDefault();
    try {
      const data = await api('/enquiries', { method: 'POST', body: form });
      setNote({ type: 'success', text: data.message });
      setForm(empty);
    } catch (err) { setNote({ type: 'error', text: err.message }); }
  }

  return (
    <>
      <section className="wrap">
        <h2>Departments</h2>
        <div className="grid">
          {departments.map(([name, text]) => <article className="card" key={name}><h3>{name}</h3><p>{text}</p></article>)}
        </div>
      </section>
      <section className="wrap">
        <h2>Find Us</h2>
        <div className="card split">
          <div>
            <h3>{SITE.name}</h3>
            <p><Pin size={16} /> {SITE.address}</p>
            <p><Phone size={16} /> <a href={`tel:${SITE.phone}`}>{SITE.phone}</a></p>
            <p><Mail size={16} /> <a href={`mailto:${SITE.email}`}>{SITE.email}</a></p>
            <p><Clock size={16} /> {SITE.hours}</p>
            <a className="btn gap" href={directions()} target="_blank" rel="noreferrer">Get Directions</a>
          </div>
          <iframe title="Location map" src={mapEmbed()} loading="lazy" />
        </div>
      </section>
      <section className="wrap medium">
        <h2>Contact &amp; Support</h2>
        <form className="card stack" onSubmit={send}>
          <input name="name" placeholder="Your name" value={form.name} onChange={change} maxLength={60} required />
          <input name="email" type="email" placeholder="Your email" value={form.email} onChange={change} maxLength={120} required />
          <input name="message" placeholder="How can we help?" value={form.message} onChange={change} maxLength={1000} required />
          {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
          <button className="btn big">Send</button>
        </form>
      </section>
    </>
  );
}
