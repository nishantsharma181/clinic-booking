import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';
import { Reviews, Words, greeting } from '../extras.jsx';
import { SymptomHelper } from '../widgets.jsx';
import { DoctorCard, CallBack, useDoctors } from '../parts.jsx';
import { SPECIALITIES, day } from '../data.js';
import { Calendar, Pill, Phone, Steth, Shield } from '../icons.jsx';

const slides = [
  ['Care you can book in a few clicks', 'Doctor appointments, medicines and reports from one place.', 'book', 'Book Appointment'],
  ['One account for your whole family', 'Book for parents and children from your own login.', 'profile', 'Add family'],
  ['Health checkup packages', 'Choose a package and pick your own date and time.', 'checkup', 'See packages'],
];
const quick = [
  [Steth, 'Find a Doctor', 'By speciality', '#doctors'],
  [Pill, 'Order Medicines', 'Home delivery', '#store'],
  [Shield, 'Health Checkup', 'Choose a package', '#checkup'],
  [Phone, 'Emergency', 'Call 112', 'tel:112'],
];
const steps = [['Create your account', 'Sign up once as a patient.'], ['Choose doctor and time', 'Pick a free slot that suits you.'], ['Visit with your token', 'See your place in the line online.']];
const questions = [
  ['How do I book?', 'Login as Patient, then choose a doctor, service, date and time.'],
  ['Can I book for my parents?', 'Yes. Add them under Family in your profile.'],
  ['Can I cancel?', 'Yes, from My Appointments.'],
  ['How do I pay for medicines?', 'Cash on delivery, or the demo online payment.'],
];

function Slider({ user }) {
  const [i, setI] = useState(0);
  const [missing, setMissing] = useState({});
  useEffect(() => {
    if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    const t = setTimeout(() => setI((i + 1) % slides.length), 6000);
    return () => clearTimeout(t);
  }, [i]);
  const [title, text, page, label] = slides[i];
  return (
    <section className="hero">
      {slides.map((s, n) => missing[n]
        ? null
        : <img key={n} className={n === i ? 'hero-img on' : 'hero-img'} src={`/photos/hero${n + 1}.jpg`} alt="" onError={() => setMissing(m => ({ ...m, [n]: true }))} />)}
      <div className="shade" />
      {missing[i] && <div className="holder">Photo: <b>hero{i + 1}.jpg</b></div>}
      <div className="wrap hero-text" key={i}>
        <span className="eyebrow">{greeting()}{user ? `, ${user.name.split(' ')[0]}` : ''} · {SITE.name}</span>
        <h1>{title}</h1>
        <p>{text}</p>
        <div className="actions wrap-row">
          <a href={`#${page}`} className="btn big"><Calendar size={18} />{label}</a>
          <a href="#doctors" className="btn big ghost">Find a Doctor</a>
        </div>
      </div>
      <div className="wrap hero-dots">
        {slides.map((s, n) => <button type="button" key={n} className={n === i ? 'on' : ''} aria-label={`Slide ${n + 1}`} onClick={() => setI(n)} />)}
      </div>
    </section>
  );
}

export default function Home({ user }) {
  const { doctors } = useDoctors();
  const [packages, setPackages] = useState([]);
  const [pick, setPick] = useState({ doctor: '', date: day(0) });
  useEffect(() => { api('/services').then(s => setPackages(s.filter(x => x.category === 'package'))).catch(() => {}); }, []);

  function find(e) {
    e.preventDefault();
    sessionStorage.setItem('doctor', pick.doctor);
    sessionStorage.setItem('date', pick.date);
    window.location.hash = 'book';
  }

  return (
    <>
      <Slider user={user} />
      <div className="wrap">
        <div className="quick">
          {quick.map(([Icon, title, text, href]) => (
            <a href={href} key={title} className={href.startsWith('tel') ? 'sos-link' : ''}><span className="icon small-icon"><Icon size={20} /></span><span><b>{title}</b><small>{text}</small></span></a>
          ))}
        </div>
        <form className="card bookbar" onSubmit={find}>
          <label>Doctor
            <select value={pick.doctor} onChange={e => setPick({ ...pick, doctor: e.target.value })}>
              <option value="">Any doctor</option>
              {doctors?.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>)}
            </select>
          </label>
          <label>Date<input type="date" min={day(0)} max={day(60)} required value={pick.date} onChange={e => setPick({ ...pick, date: e.target.value })} /></label>
          <button className="btn big">Find slots</button>
        </form>
      </div>

      <section className="wrap">
        <Words text="Our Specialities" />
        <p className="sub">Choose a department to see treatments and doctors</p>
        <div className="specs">
          {SPECIALITIES.map(s => (
            <a className="card spec" href={`#speciality/${s.slug}`} key={s.slug} style={{ '--tone': s.tone }}>
              <span className="icon tone"><s.Icon size={22} /></span><h3>{s.name}</h3><p>{s.text}</p><span className="more">View department →</span>
            </a>
          ))}
        </div>
      </section>

      <section className="wrap">
        <Words text="Our Doctors" />
        <p className="sub">See who is free today</p>
        {!doctors && <p className="muted center">Loading doctors. The first load can take a minute.</p>}
        <div className="docs">{doctors?.slice(0, 4).map(d => <DoctorCard d={d} key={d._id} />)}</div>
        <p className="center gap"><a className="btn outline" href="#doctors">All doctors</a></p>
      </section>

      <section className="band">
        <div className="wrap">
          <Words text="Book in 3 easy steps" />
          <ol className="steps">
            {steps.map(([title, text], n) => <li key={title}><span>{n + 1}</span><h3>{title}</h3><p>{text}</p></li>)}
          </ol>
        </div>
      </section>

      {packages.length > 0 && (
        <section className="wrap">
          <Words text="Health Checkup Packages" />
          <p className="sub">Sample packages for demonstration</p>
          <div className="grid">{packages.slice(0, 3).map(p => <Package p={p} key={p._id} />)}</div>
        </section>
      )}

      <SymptomHelper />
      <Reviews />

      <section className="wrap two-col">
        <div>
          <h2 className="left">Common Questions</h2>
          {questions.map(([q, a]) => <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}
        </div>
        <CallBack />
      </section>
    </>
  );
}

export function Package({ p }) {
  return (
    <article className="card package">
      <h3>{p.name}</h3>
      <p>{p.description}</p>
      <ul>{(p.includes || []).map(x => <li key={x}>{x}</li>)}</ul>
      <strong>₹{p.price}</strong>
      <a className="btn" href="#book" onClick={() => sessionStorage.setItem('service', p._id)}>Book package</a>
    </article>
  );
}
