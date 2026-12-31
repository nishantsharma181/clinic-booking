import { useEffect, useState } from 'react';
import { api } from './api.js';

const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export function WeekOff() {
  const [off, setOff] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { api('/doctor/offdays').then(setOff).catch(() => {}); }, []);
  const toggle = n => {
    setError('');
    const offDays = off.includes(n) ? off.filter(x => x !== n) : [...off, n];
    api('/doctor/offdays', { method: 'PUT', body: { offDays } }).then(d => setOff(d.offDays)).catch(e => setError(e.message));
  };
  return (
    <div className="card stack gap">
      <h3>Weekly off</h3>
      <p>Tap the days you do not sit.</p>
      <div className="days-off">
        {NAMES.map((name, n) => <button type="button" key={name} className={off.includes(n) ? 'choice selected' : 'choice'} aria-pressed={off.includes(n)} onClick={() => toggle(n)}>{name}</button>)}
      </div>
      {error && <p className="note error">{error}</p>}
    </div>
  );
}
