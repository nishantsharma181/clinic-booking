import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';

const features = [
  ['💊', 'Online Medicine Store', 'Easy ordering with cash on delivery.', 'store'],
  ['📅', 'Doctor Appointment', 'Book your consultation online.', 'book'],
  ['🏥', 'Hospital Information', 'Departments, map and contact.', 'info'],
  ['❤️', 'Patient Care', 'Health tips, reports and support.', 'care'],
];
const reasons = [
  ['🔒', 'Secure login', 'Passwords are stored hashed.'],
  ['📱', 'Works on all devices', 'Mobile, tablet and desktop.'],
  ['⚡', 'Live availability', 'See free slots and medicine stock.'],
];

export default function Home() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/services').then(setServices).catch(e => setError(e.message)); }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="tag">{SITE.name} Healthcare</span>
            <h1>Better Health,<br /><em>A Healthier Tomorrow</em></h1>
            <p>Book doctor appointments and order medicines online, from one place.</p>
            <div className="actions wrap-row">
              <a href="#book" className="btn big">Book Appointment →</a>
              <a href="#store" className="btn big outline">Order Medicines</a>
            </div>
          </div>
          <div className="art" aria-hidden="true">
            <div className="cross">✚</div>
            <span>🩺 Trusted care</span>
            <span>💊 Online pharmacy</span>
            <span>📅 Easy booking</span>
          </div>
        </div>
      </section>

      <div className="wrap grid features">
        {features.map(([icon, title, text, page]) => (
          <a className="card feature" href={`#${page}`} key={title}>
            <span className="icon">{icon}</span><h3>{title}</h3><p>{text}</p>
          </a>
        ))}
      </div>

      <section className="wrap">
        <h2>Our Services</h2>
        {error && <p className="note error">{error}</p>}
        {!error && services.length === 0 && <p className="muted center">Loading services. The first load can take a minute.</p>}
        <div className="grid">
          {services.map(s => (
            <article className="card" key={s._id}>
              <h3>{s.name}</h3>
              <p>{s.description}</p>
              <strong>₹{s.price}</strong>
            </article>
          ))}
        </div>
      </section>

      <section className="wrap">
        <h2>Why Choose Us</h2>
        <div className="grid">
          {reasons.map(([icon, title, text]) => (
            <div className="card center" key={title}><span className="icon">{icon}</span><h3>{title}</h3><p>{text}</p></div>
          ))}
        </div>
      </section>
    </>
  );
}
