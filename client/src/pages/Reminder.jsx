import { useState } from 'react';
import { reminderIcs } from '../pdf.js';
import { day } from '../data.js';

export default function Reminder() {
  const [form, setForm] = useState({ name: '', time: '09:00', start: day(0), days: 5 });
  const [done, setDone] = useState(false);
  const field = key => ({ value: form[key], onChange: e => { setForm({ ...form, [key]: e.target.value }); setDone(false); } });
  return (
    <section className="wrap medium">
      <h2>Medicine Reminder</h2>
      <p className="sub">Adds a daily alarm to your phone calendar. Follow your doctor's advice for dose and time.</p>
      <form className="card stack" onSubmit={e => { e.preventDefault(); reminderIcs(form); setDone(true); }}>
        <label>Medicine name<input required maxLength={60} {...field('name')} /></label>
        <div className="two">
          <label>Time<input type="time" required {...field('time')} /></label>
          <label>For how many days<input type="number" min="1" max="90" required {...field('days')} /></label>
        </div>
        <label>Start date<input type="date" min={day(0)} required {...field('start')} /></label>
        <button className="btn big">Add to calendar</button>
        {done && <p className="note success">File downloaded. Open it to add the reminder to your calendar.</p>}
      </form>
    </section>
  );
}
