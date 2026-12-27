import { useEffect, useState } from 'react';
import { api } from '../api.js';

const steps = [
  ['1', 'Choose a service', 'Pick the care you need.'],
  ['2', 'Pick date and time', 'Only free slots can be selected.'],
  ['3', 'Get confirmation', 'The clinic confirms your visit.'],
];

export default function Home() {
  const [services, setServices] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/services').then(setServices).catch(e => setError(e.message)); }, []);

  return (
    <>
      <section className="hero">
        <div className="wrap">
          <span className="tag">Online appointments</span>
          <h1>Your health,<br />on your <em>schedule</em></h1>
          <p>Book a doctor visit in under a minute. No calls and no waiting in line.</p>
          <a href="#book" className="btn big">Book Appointment</a>
        </div>
      </section>

      <section className="wrap">
        <h2>Our Services</h2>
        {error && <p className="note error">{error}</p>}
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
        <h2>How it works</h2>
        <div className="grid">
          {steps.map(([n, title, text]) => (
            <div className="card center" key={n}>
              <span className="num">{n}</span>
              <h3>{title}</h3>
              <p>{text}</p>
            </div>
          ))}
        </div>
      </section>
    </>
  );
}
