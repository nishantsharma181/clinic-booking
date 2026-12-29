import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';
import Heart from '../Heart.jsx';
import { Skeleton, Reviews, Typer, Words, Counter, greeting } from '../extras.jsx';
import { SymptomHelper } from '../widgets.jsx';
import { Calendar, Pill, Pulse, File, Shield, Pin, Phone, Steth, Clock } from '../icons.jsx';

const features = [
  [Pulse, 'Live appointment booking', 'Pick a doctor, see free slots and get your token number.', 'book', 'wide'],
  [Pill, 'Medicine store', 'Order online. Cash on delivery or demo payment.', 'store', ''],
  [File, 'Digital prescription', 'Download it as a PDF after your visit.', 'my', ''],
  [Shield, 'Patient care', 'Health tips, BMI, reports and support.', 'care', ''],
  [Pin, 'Find us', 'Departments, map and directions.', 'info', ''],
];
const steps = ['Create your account', 'Choose doctor and time slot', 'Visit the clinic at your time'];
const questions = [
  ['How do I book?', 'Login as Patient, then choose a doctor, service, date and time.'],
  ['Can I cancel?', 'Yes, from My Appointments.'],
  ['How do I pay for medicines?', 'Cash on delivery, or the demo online payment.'],
  ['Can I rate a doctor?', 'Yes, after your visit is completed.'],
];
// Aaj ki date IST me (YYYY-MM-DD)
const day = n => new Date(Date.now() + 5.5 * 3600000 + n * 86400000).toISOString().slice(0, 10);

export default function Home({ user }) {
  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [next, setNext] = useState('');
  const [pick, setPick] = useState({ doctor: '', date: day(0) });
  const [error, setError] = useState('');
  useEffect(() => {
    api('/doctors').then(setDoctors).catch(() => {});
    api('/services').then(setServices).catch(e => setError(e.message));
  }, []);

  // pehle doctor ka asli agla free slot (aaj, warna kal)
  useEffect(() => {
    if (!doctors[0]) return;
    (async () => {
      for (const n of [0, 1]) {
        const slot = (await api(`/slots?date=${day(n)}&doctorId=${doctors[0]._id}`)).find(s => s.available);
        if (slot) return setNext(`${n ? 'Tomorrow' : 'Today'} ${slot.time}`);
      }
    })().catch(() => {});
  }, [doctors]);

  function find(e) {
    e.preventDefault();
    sessionStorage.setItem('doctor', pick.doctor);
    sessionStorage.setItem('date', pick.date);
    window.location.hash = 'book';
  }

  return (
    <>
      <section className="hero">
        <div className="wrap hero-grid">
          <div>
            <span className="pill"><i />{greeting()}{user ? `, ${user.name.split(' ')[0]}` : ''} · {SITE.hours}</span>
            <h1>Every heartbeat<br /><Typer words={['matters to us.', 'Book Your Doctor', 'Order Medicines Online']} /></h1>
            <p>Book doctor appointments and order medicines online, from one secure place.</p>
            <div className="actions wrap-row">
              <a href="#book" className="btn big"><Calendar size={18} />Book appointment</a>
              <a href="#store" className="btn big ghost"><Pill size={18} />Order medicines</a>
            </div>
          </div>
          <Heart>
            {next && <a href="#book" className="float f1"><Clock size={18} /><span><small>Next free slot</small>{next}</span></a>}
            {doctors.length > 0 && <a href="#doctors" className="float f2"><Steth size={18} /><span><small>Doctors</small>{doctors.length} available</span></a>}
            <a href="tel:112" className="float f3"><Phone size={18} /><span><small>Emergency</small>Call 112</span></a>
          </Heart>
        </div>
      </section>

      <div className="wrap">
        <form className="card bookbar" onSubmit={find}>
          <label>Doctor
            <select value={pick.doctor} onChange={e => setPick({ ...pick, doctor: e.target.value })}>
              <option value="">Any doctor</option>
              {doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>)}
            </select>
          </label>
          <label>Date<input type="date" min={day(0)} max={day(60)} required value={pick.date} onChange={e => setPick({ ...pick, date: e.target.value })} /></label>
          <button className="btn big">Find slots</button>
        </form>
      </div>

      <section className="wrap">
        <Words text="Everything in one place" />
        <div className="bento">
          {features.map(([Icon, title, text, page, size]) => (
            <a className={`card feature ${size}`} href={`#${page}`} key={title}>
              <span className="icon"><Icon size={22} /></span><h3>{title}</h3><p>{text}</p>
            </a>
          ))}
        </div>
        {doctors.length > 0 && services.length > 0 && (
          <div className="strip">
            <div><Counter to={doctors.length} />Doctors</div>
            <div><Counter to={services.length} />Services</div>
          </div>
        )}
      </section>

      <SymptomHelper />

      <section className="wrap">
        <Words text="Our Services" />
        {error && <p className="note error">{error}</p>}
        {!error && services.length === 0 && <><p className="muted center">Loading services. The first load can take a minute.</p><div className="grid"><Skeleton /></div></>}
        <div className="grid">
          {services.map(s => (
            <article className="card" key={s._id}><h3>{s.name}</h3><p>{s.description}</p><strong>₹{s.price}</strong></article>
          ))}
        </div>
      </section>

      <section className="wrap">
        <Words text="Find by Speciality" />
        <div className="grid">
          {['General Physician', 'Dentist', 'Dermatologist'].map(s => (
            <a className="card center feature" href="#doctors" key={s} onClick={() => sessionStorage.setItem('speciality', s)}><h3>{s}</h3><p>See doctors →</p></a>
          ))}
        </div>
      </section>

      <section className="wrap">
        <Words text="How It Works" />
        <div className="grid">
          {steps.map((step, i) => <div className="card center" key={step}><span className="num">{i + 1}</span><h3>{step}</h3></div>)}
        </div>
      </section>

      <Reviews />

      <section className="wrap medium">
        <Words text="Common Questions" />
        {questions.map(([q, a]) => <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}
      </section>

      <div className="wrap">
        <div className="sunset">
          <div><h2>Care that stays with you, day to night.</h2><p>Book any time. Visit at your slot.</p></div>
          <a className="btn big light" href="#book">Book appointment</a>
        </div>
      </div>
    </>
  );
}
