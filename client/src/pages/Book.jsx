import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';
import { slipPdf, addToCalendar } from '../pdf.js';
import { PayDemo } from '../widgets.jsx';
import { t } from '../i18n.js';

// Aaj ki date IST me (YYYY-MM-DD)
const day = offset => new Date(Date.now() + 5.5 * 3600000 + offset * 86400000).toISOString().slice(0, 10);

export default function Book() {
  const [services, setServices] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [doctorId, setDoctorId] = useState(() => sessionStorage.getItem('doctor') || '');
  useEffect(() => { sessionStorage.removeItem('doctor'); }, []);
  const [serviceId, setServiceId] = useState(() => sessionStorage.getItem('service') || '');
  useEffect(() => { sessionStorage.removeItem('service'); }, []);
  const [family, setFamily] = useState([]);
  const [who, setWho] = useState('');
  useEffect(() => { api('/me').then(m => setFamily(m.family || [])).catch(() => {}); }, []);
  const [date, setDate] = useState(() => sessionStorage.getItem('date') || '');
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [note, setNote] = useState(null);
  const [done, setDone] = useState(null);
  const [busy, setBusy] = useState(false);
  const [payment, setPayment] = useState('clinic');
  const [paying, setPaying] = useState(false);
  const fee = services.find(s => s._id === serviceId)?.price;
  const showError = e => setNote({ type: 'error', text: e.message });

  useEffect(() => { api('/doctors').then(setDoctors).catch(showError); }, []);
  useEffect(() => { api('/services').then(setServices).catch(showError); }, []);
  // "Book again" se aaye ho to wahi service chun lo
  useEffect(() => {
    const name = sessionStorage.getItem('serviceName');
    const found = name && services.find(s => s.name === name);
    if (found) { setServiceId(found._id); sessionStorage.removeItem('serviceName'); }
  }, [services]);

  const loadSlots = useCallback(async (value, doctor) => {
    setSlot('');
    setSlots([]);
    if (value && doctor) await api(`/slots?date=${value}&doctorId=${doctor}`).then(setSlots).catch(showError);
  }, []);

  // home ke booking bar se aaye ho to slots turant dikhao
  useEffect(() => { sessionStorage.removeItem('date'); loadSlots(date, doctorId); }, []);

  async function confirm() {
    setPaying(false);
    setBusy(true);
    setNote(null);
    try {
      setDone(await api('/appointments', { method: 'POST', body: { doctorId, serviceId, date, slot, payment, patient: family.find(m => m._id === who) } }));
      setNote({ type: 'success', text: `Request sent for ${date} at ${slot}. Status: pending.` });
    } catch (err) {
      showError(err);
    }
    await loadSlots(date, doctorId);
    setBusy(false);
  }

  const steps = [['Doctor', doctorId], ['Service', serviceId], ['Date', date], ['Time', slot]];

  return (
    <section className="wrap medium">
      <h2>{t('Book an Appointment')}</h2>

      <ol className="progress">{steps.map(([name, ok]) => <li className={ok ? 'ok' : ''} key={name}>{name}</li>)}</ol>
      {done && (
        <div className="popup" role="dialog" aria-label="Booking sent">
          <div className="card center stack">
            <span className="tick">✓</span><h3>Booking request sent</h3>
            <p>{done.doctorName}, {done.date} at {done.slot}{done.patientName && ` for ${done.patientName}`}</p>
            <div className="token big"><small>Your token</small><b>{done.token}</b></div>
            <p>{done.ahead} patient(s) before you that day</p>
            <button className="btn" onClick={() => slipPdf(done)}>Download PDF slip</button>
            <button className="btn outline" onClick={() => addToCalendar(done)}>Add to calendar</button>
            <button className="text" onClick={() => setDone(null)}>Close</button>
          </div>
        </div>
      )}
      {paying && <PayDemo amount={fee} onPaid={confirm} onClose={() => setPaying(false)} />}
      <div className="card stack">
        <label>{t('Appointment for')}
          <select value={who} onChange={e => setWho(e.target.value)}>
            <option value="">{t('Myself')}</option>
            {family.map(m => <option key={m._id} value={m._id}>{m.name} ({m.relation})</option>)}
          </select>
        </label>
        <a className="small" href="#profile">+ Add a family member</a>
        <h3>{t('Choose doctor')}</h3>
        <div className="choices">
          {doctors.map(d => (
            <button key={d._id} className={doctorId === d._id ? 'choice selected' : 'choice'} onClick={() => { setDoctorId(d._id); setNote(null); loadSlots(date, d._id); }}>
              {d.name}<small>{d.specialty}</small>
            </button>
          ))}
        </div>

        <h3>{t('Choose service')}</h3>
        <div className="choices">
          {services.map(s => (
            <button key={s._id} className={serviceId === s._id ? 'choice selected' : 'choice'} onClick={() => setServiceId(s._id)}>
              {s.name}<small>₹{s.price}</small>
            </button>
          ))}
        </div>

        <h3>{t('Pick a date')}</h3>
        <div className="days">
          {[0, 1, 2, 3, 4, 5, 6].map(n => {
            const value = day(n);
            const d = new Date(`${value}T00:00:00Z`);
            return (
              <button key={value} className={date === value ? 'choice selected' : 'choice'} onClick={() => { setDate(value); setNote(null); loadSlots(value, doctorId); }}>
                {n === 0 ? 'Today' : d.toLocaleDateString('en-IN', { weekday: 'short', timeZone: 'UTC' })}<small>{d.getUTCDate()}/{d.getUTCMonth() + 1}</small>
              </button>
            );
          })}
        </div>
        <input type="date" aria-label="Appointment date" min={day(0)} max={day(60)} value={date}
          onChange={e => { setDate(e.target.value); setNote(null); loadSlots(e.target.value, doctorId); }} />

        <h3>{t('Pick a time')}</h3>
        {slots[0]?.leave && <p className="note error">The doctor is on leave that day. Choose another date.</p>}
        {slots.length === 0 && <p className="muted">Select a doctor and date to see the time slots.</p>}
        {[['Morning', s => s.time < '15:00'], ['Evening', s => s.time >= '15:00']].map(([label, match]) => slots.length > 0 && (
          <div key={label}>
            <h4>{label}</h4>
            <div className="slots">
              {slots.filter(match).map(s => (
                <button key={s.time} disabled={!s.available} className={slot === s.time ? 'choice selected' : 'choice'} onClick={() => setSlot(s.time)}>{s.time}</button>
              ))}
            </div>
          </div>
        ))}

        <h3>{t('Payment')}</h3>
        <div className="tabs">
          {[['clinic', 'Pay at clinic'], ['demo', 'Pay online (Demo)']].map(([id, label]) => <button type="button" key={id} className={payment === id ? 'choice selected' : 'choice'} onClick={() => setPayment(id)}>{label}</button>)}
        </div>

        {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
        <button className="btn big" disabled={!doctorId || !serviceId || !date || !slot || busy} onClick={() => payment === 'demo' ? setPaying(true) : confirm()}>
          {busy ? 'Booking...' : t('Confirm Booking')}
        </button>
      </div>
    </section>
  );
}
