import { Pill, CalendarDays, Hospital, HeartPulse, Lock, Smartphone, Zap, ClipboardList } from 'lucide-react';
import { Scene, Skeleton, Reviews } from '../extras.jsx';
import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';

const features = [
  [<Pill />, 'Online Medicine Store', 'Easy ordering with cash on delivery.', 'store'],
  [<CalendarDays />, 'Doctor Appointment', 'Book your consultation online.', 'book'],
  [<Hospital />, 'Hospital Information', 'Departments, map and contact.', 'info'],
  [<HeartPulse />, 'Patient Care', 'Health tips, reports and support.', 'care'],
];
const reasons = [
  [<Lock />, 'Secure login', 'Passwords are stored hashed.'],
  [<Smartphone />, 'Works on all devices', 'Mobile, tablet and desktop.'],
  [<Zap />, 'Live availability', 'See free slots and medicine stock.'],
  [<CalendarDays />, 'Easy booking', 'Pick a date and time online.'],
  [<Pill />, 'Cash on delivery', 'Pay when your medicines arrive.'],
  [<ClipboardList />, 'Your appointments', 'Check them any time after login.'],
];
const steps = ['Create your account', 'Choose a service and time slot', 'Visit the clinic at your time'];

export default function Home() {
  const [services, setServices] = useState([]);
  const [doctorCount, setDoctorCount] = useState(0);
  useEffect(() => { api('/doctors').then(d => setDoctorCount(d.length)).catch(() => {}); }, []);
  const [error, setError] = useState('');
  useEffect(() => { api('/services').then(setServices).catch(e => setError(e.message)); }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <svg className="ecg" viewBox="0 0 300 50" aria-hidden="true"><path pathLength="100" d="M0 25H90l10-12 12 30 14-40 12 32 10-10H300" /></svg>
            <span className="tag">{SITE.name}</span>
            <h1>Better Health,<br /><em>A Healthier Tomorrow</em></h1>
            <p>Book doctor appointments and order medicines online, from one place.</p>
            <div className="actions wrap-row">
              <a href="#book" className="btn big">Book Appointment →</a>
              <a href="#store" className="btn big outline">Order Medicines</a>
            </div>
          </div>
          <Scene />
        </div>
      </section>

      <div className="wrap grid features">
        {features.map(([icon, title, text, page]) => (
          <a className="card feature" href={`#${page}`} key={title}>
            <span className="icon">{icon}</span><h3>{title}</h3><p>{text}</p>
          </a>
        ))}
      </div>

      {doctorCount > 0 && services.length > 0 && (
        <div className="wrap strip">
          <div><strong>{doctorCount}</strong>Doctors</div>
          <div><strong>{services.length}</strong>Services</div>
        </div>
      )}

      <section className="wrap">
        <h2>Our Services</h2>
        {error && <p className="note error">{error}</p>}
        {!error && services.length === 0 && <><p className="muted center">Loading services. The first load can take a minute.</p><div className="grid"><Skeleton /></div></>}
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
        <h2>Find by Speciality</h2>
        <div className="grid">
          {['General Physician', 'Dentist', 'Dermatologist'].map(s => (
            <a className="card center" href="#doctors" key={s} onClick={() => sessionStorage.setItem('speciality', s)}><h3>{s}</h3><p>See doctors</p></a>
          ))}
        </div>
      </section>

      <section className="wrap medium">
        <h2>Common Questions</h2>
        {[['How do I book?', 'Login, choose a doctor, service, date and time.'],
          ['Can I cancel?', 'Yes, from My Appointments.'],
          ['How do I pay for medicines?', 'Cash on delivery.']].map(([q, a]) => (
          <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>
        ))}
      </section>

      <section className="wrap">
        <h2>How It Works</h2>
        <div className="grid">
          {steps.map((step, i) => (
            <div className="card center" key={step}><span className="num">{i + 1}</span><h3>{step}</h3></div>
          ))}
        </div>
      </section>

      <Reviews />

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
