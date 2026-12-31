import { useState } from 'react';
import { DocPhoto, Availability, bookDoctor, useDoctors } from '../parts.jsx';
import { Stars, Toast } from '../extras.jsx';
import { specialityOf } from '../data.js';
import { SITE } from '../site.js';
import { Clock, Phone } from '../icons.jsx';

export default function DoctorProfile({ id }) {
  const { doctors, error } = useDoctors();
  const [toast, setToast] = useState('');
  const d = doctors?.find(x => x._id === id);
  if (!d) return <section className="wrap medium"><p className="card center">{error || (doctors ? 'Doctor not found.' : 'Loading...')}</p></section>;
  const s = specialityOf(d);
  const leaves = (d.leaves || []).filter(x => x >= new Date(Date.now() + 5.5 * 3600000).toISOString().slice(0, 10)).sort();
  const share = `${d.name} (${d.specialty}) at ${SITE.name}: ${window.location.origin}/#dr/${d._id}`;
  return (
    <section className="wrap">
      <div className="card profile">
        <DocPhoto d={d} big />
        <div>
          <Availability d={d} />
          <h2 className="left">{d.name}</h2>
          <p><span>{d.specialty}</span> · <span>{`${d.experience} years experience`}</span></p>
          <p>{d.ratings ? <><Stars n={d.stars} /> {d.stars} ({d.ratings} ratings)</> : 'No ratings yet'}</p>
          <p>{d.about}</p>
          <p><Clock size={16} /> {d.timing}</p>
          {d.phone && <p><Phone size={16} /> <a href={`tel:${d.phone}`}>{d.phone}</a></p>}
          {leaves.length > 0 && <p className="note error">On leave: {leaves.join(', ')}</p>}
          <p><strong>₹{d.fee}</strong> consultation</p>
          <div className="actions wrap-row">
            <a className="btn big" href="#book" onClick={() => bookDoctor(d._id)}>Book Appointment</a>
            <a className="btn outline" href={`https://wa.me/?text=${encodeURIComponent(share)}`} target="_blank" rel="noreferrer">Share on WhatsApp</a>
            <button type="button" className="btn outline" onClick={() => navigator.clipboard?.writeText(share).then(() => setToast('Link copied'))}>Copy link</button>
          </div>
        </div>
      </div>
      {s && <div className="card gap">
        <h3>Treats</h3>
        <div className="chips start">{s.treatments.map(t => <span className="tag" key={t}>{t}</span>)}</div>
        <a href={`#speciality/${s.slug}`}>{`More about ${s.name} →`}</a>
      </div>}
      <Toast text={toast} />
    </section>
  );
}
