import { useCallback, useEffect, useState } from 'react';
import { api } from '../api.js';

// Aaj ki date IST me (YYYY-MM-DD)
const day = offset => new Date(Date.now() + 5.5 * 3600000 + offset * 86400000).toISOString().slice(0, 10);

export default function Book() {
  const [services, setServices] = useState([]);
  const [serviceId, setServiceId] = useState('');
  const [date, setDate] = useState('');
  const [slots, setSlots] = useState([]);
  const [slot, setSlot] = useState('');
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const showError = e => setNote({ type: 'error', text: e.message });

  useEffect(() => { api('/services').then(setServices).catch(showError); }, []);

  const loadSlots = useCallback(async value => {
    setSlot('');
    setSlots([]);
    if (value) await api(`/slots?date=${value}`).then(setSlots).catch(showError);
  }, []);

  async function confirm() {
    setBusy(true);
    setNote(null);
    try {
      await api('/appointments', { method: 'POST', body: { serviceId, date, slot } });
      setNote({ type: 'success', text: `Request sent for ${date} at ${slot}. Status: pending.` });
    } catch (err) {
      showError(err);
    }
    await loadSlots(date);
    setBusy(false);
  }

  return (
    <section className="wrap medium">
      <h2>Book an Appointment</h2>

      <div className="card stack">
        <h3><span className="num small">1</span> Choose service</h3>
        <div className="choices">
          {services.map(s => (
            <button key={s._id} className={serviceId === s._id ? 'choice selected' : 'choice'} onClick={() => setServiceId(s._id)}>
              {s.name}<small>₹{s.price}</small>
            </button>
          ))}
        </div>

        <h3><span className="num small">2</span> Pick a date</h3>
        <input type="date" aria-label="Appointment date" min={day(0)} max={day(60)} value={date}
          onChange={e => { setDate(e.target.value); setNote(null); loadSlots(e.target.value); }} />

        <h3><span className="num small">3</span> Pick a time</h3>
        {slots.length === 0 && <p className="muted">Select a date to see the time slots.</p>}
        <div className="slots">
          {slots.map(s => (
            <button key={s.time} disabled={!s.available} className={slot === s.time ? 'choice selected' : 'choice'} onClick={() => setSlot(s.time)}>
              {s.time}
            </button>
          ))}
        </div>

        {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
        <button className="btn big" disabled={!serviceId || !date || !slot || busy} onClick={confirm}>
          {busy ? 'Booking...' : 'Confirm Booking'}
        </button>
      </div>
    </section>
  );
}
