import { useState } from 'react';
import { DoctorCard, CallBack, useDoctors } from '../parts.jsx';
import { SPECIALITIES } from '../data.js';

export default function Speciality({ slug }) {
  const s = SPECIALITIES.find(x => x.slug === slug) || SPECIALITIES[0];
  const [tab, setTab] = useState('Treatments');
  const { doctors, error } = useDoctors();
  const mine = doctors?.filter(d => d.specialty === s.doctor) || [];
  return (
    <>
      <section className="banner" style={{ '--tone': s.tone }}>
        <div className="wrap">
          <small><a href="#home">Home</a> / Specialities / {s.name}</small>
          <h1><s.Icon size={40} /> {s.name}</h1>
          <p>{s.text}</p>
        </div>
      </section>
      <section className="wrap with-side">
        <div>
          <div className="tabs three">
            {['Treatments', 'Doctors', 'Questions'].map(t => <button type="button" key={t} className={tab === t ? 'choice selected' : 'choice'} onClick={() => setTab(t)}>{t}</button>)}
          </div>
          {tab === 'Treatments' && <div className="grid gap">{s.treatments.map(t => <div className="card" key={t}><h3>{t}</h3><p>{`Talk to our ${s.doctor.toLowerCase()} about it.`}</p></div>)}</div>}
          {tab === 'Doctors' && <div className="gap">
            {error && <p className="note error">{error}</p>}
            {!doctors && <p className="muted">Loading...</p>}
            {doctors && !mine.length && <p className="card">No doctor added for this department yet. Use the call back form.</p>}
            <div className="docs">{mine.map(d => <DoctorCard d={d} key={d._id} />)}</div>
          </div>}
          {tab === 'Questions' && <div className="gap">{s.faqs.map(([q, a]) => <details className="card" key={q}><summary>{q}</summary><p>{a}</p></details>)}</div>}
        </div>
        <CallBack topic={s.name} key={s.slug} />
      </section>
    </>
  );
}
