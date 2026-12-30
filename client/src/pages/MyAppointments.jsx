import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Toast, Stars } from '../extras.jsx';
import { slipPdf, prescriptionPdf, addToCalendar } from '../pdf.js';

function Rate({ a, onDone }) {
  const [stars, setStars] = useState(0);
  const [comment, setComment] = useState('');
  const [error, setError] = useState('');
  const send = e => {
    e.preventDefault();
    api(`/appointments/${a._id}/rate`, { method: 'POST', body: { stars, comment } }).then(onDone).catch(x => setError(x.message));
  };
  return (
    <form className="rate" onSubmit={send}>
      <span>Rate your visit:</span>
      {[1, 2, 3, 4, 5].map(n => <button type="button" key={n} className={n <= stars ? 'star on' : 'star'} aria-label={`${n} stars`} onClick={() => setStars(n)}>★</button>)}
      {stars > 0 && <>
        <input aria-label="Comment" placeholder="Comment (optional, shown without your name)" maxLength={200} value={comment} onChange={e => setComment(e.target.value)} />
        <button className="btn">Submit</button>
      </>}
      {error && <p className="note error">{error}</p>}
    </form>
  );
}

export default function MyAppointments({ user }) {
  const [items, setItems] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const load = () => api('/appointments/mine').then(setItems).catch(e => setError(e.message));
  // har 30 second me token ki position taza hoti hai
  useEffect(() => { load(); const t = setInterval(load, 30000); return () => clearInterval(t); }, []);

  async function cancel(id) {
    if (!window.confirm('Cancel this appointment?')) return;
    setError('');
    await api(`/appointments/${id}/cancel`, { method: 'PATCH' }).then(() => setToast('Appointment cancelled')).catch(e => setError(e.message));
    load();
  }

  return (
    <section className="wrap medium">
      <h2>My Appointments</h2>
      {error && <p className="note error">{error}</p>}
      {!items && !error && <p className="muted center">Loading...</p>}
      {items?.length === 0 && <div className="card center"><p>No appointments yet. <a href="#book">Book one</a></p></div>}
      {items?.map(a => (
        <article className="card gap" key={a._id}>
          <div className="row">
            <div className="token"><small>Token</small><b>{a.token}</b></div>
            <div className="grow">
              <h3>{a.serviceName}</h3>
              <p>{a.doctorName}{a.patientName && <> · For <b>{a.patientName}</b> ({a.patientRelation})</>}</p>
              <p>{a.date} at {a.slot} · ₹{a.price} {a.payment === 'demo' && <span className="badge packed">demo paid</span>}</p>
              {['pending', 'confirmed'].includes(a.status) && <p className="live"><i /> <b>{a.ahead}</b> patient(s) before you{a.serving > 0 && <> · Token {a.serving} seen</>}</p>}
            </div>
            <div className="actions wrap-row">
              <span className={`badge ${a.status}`}>{a.status}</span>
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline" onClick={() => addToCalendar(a)}>Calendar</button>}
              {a.status !== 'cancelled' && <button className="btn outline" onClick={() => slipPdf(a)}>Slip</button>}
              {a.prescription?.medicines && <button className="btn" onClick={() => prescriptionPdf(a, a.patientName || user.name)}>Prescription</button>}
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline danger" onClick={() => cancel(a._id)}>Cancel</button>}
            </div>
          </div>
          {a.status === 'completed' && (a.rating?.stars
            ? <p>Your rating: <Stars n={a.rating.stars} /></p>
            : <Rate a={a} onDone={() => { setToast('Thank you for rating'); load(); }} />)}
        </article>
      ))}
      <Toast text={toast} />
    </section>
  );
}
