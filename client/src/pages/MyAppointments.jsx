import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Toast, Stars } from '../extras.jsx';
import { QrCode } from '../qrview.jsx';
import { day } from '../data.js';
import { SITE } from '../site.js';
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

function Reschedule({ a, onDone, onClose }) {
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => {
    setSlots([]);
    if (date) api(`/slots?date=${date}&doctorId=${a.doctorId}`).then(setSlots).catch(e => setError(e.message));
  }, [date]);
  const move = slot => api(`/appointments/${a._id}/reschedule`, { method: 'PATCH', body: { date, slot } }).then(onDone).catch(e => setError(e.message));
  return (
    <div className="stack resched">
      <label>New date<input type="date" min={day(0)} max={day(60)} value={date} onChange={e => { setDate(e.target.value); setError(''); }} /></label>
      {slots[0]?.leave && <p className="note error">The doctor is on leave that day.</p>}
      <div className="slots">{slots.map(s => <button type="button" key={s.time} className="choice" disabled={!s.available} onClick={() => move(s.time)}>{s.time}</button>)}</div>
      {error && <p className="note error">{error}</p>}
      <p className="small">After a change the clinic confirms it again.</p>
      <button type="button" className="text" onClick={onClose}>Close</button>
    </div>
  );
}

const message = a => `${SITE.name} booking\nDoctor: ${a.doctorName}\nDate: ${a.date} at ${a.slot}\nToken: ${a.token}${a.patientName ? `\nPatient: ${a.patientName}` : ''}`;

export default function MyAppointments({ user }) {
  const [items, setItems] = useState(null);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const [moving, setMoving] = useState('');
  const [qr, setQr] = useState(null);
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
            <div className="actions appt-actions">
              <span className={`badge ${a.status}`}>{a.status}</span>
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline" onClick={() => addToCalendar(a)}>Calendar</button>}
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline" onClick={() => setMoving(a._id)}>Reschedule</button>}
              {['completed', 'cancelled'].includes(a.status) && <a className="btn" href="#book" onClick={() => { sessionStorage.setItem('doctor', a.doctorId); sessionStorage.setItem('serviceName', a.serviceName); }}>Book again</a>}
              {a.status !== 'cancelled' && <button className="btn outline" onClick={() => setQr(a)}>QR</button>}
              {a.status !== 'cancelled' && <a className="btn outline" href={`https://wa.me/?text=${encodeURIComponent(message(a))}`} target="_blank" rel="noreferrer">WhatsApp</a>}
              {a.status !== 'cancelled' && <button className="btn outline" onClick={() => slipPdf(a)}>Slip</button>}
              {a.prescription?.medicines && <button className="btn" onClick={() => prescriptionPdf(a, a.patientName || user.name)}>Prescription</button>}
              {['pending', 'confirmed'].includes(a.status) && <button className="btn outline danger" onClick={() => cancel(a._id)}>Cancel</button>}
            </div>
          </div>
          {moving === a._id && <Reschedule a={a} onClose={() => setMoving('')} onDone={() => { setMoving(''); setToast('Appointment moved'); load(); }} />}
          {a.status === 'completed' && (a.rating?.stars
            ? <p>Your rating: <Stars n={a.rating.stars} /></p>
            : <Rate a={a} onDone={() => { setToast('Thank you for rating'); load(); }} />)}
        </article>
      ))}
      {qr && (
        <div className="popup" role="dialog" aria-label="Booking QR code">
          <div className="card center stack">
            <h3>Show at reception</h3>
            <QrCode a={qr} />
            <p>Token {qr.token} · {qr.date} at {qr.slot}</p>
            <button type="button" className="text" onClick={() => setQr(null)}>Close</button>
          </div>
        </div>
      )}
      <Toast text={toast} />
    </section>
  );
}
