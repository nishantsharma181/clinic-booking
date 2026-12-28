import { useEffect, useState } from 'react';
import { api } from '../api.js';
import Bmi from './Bmi.jsx';

const tips = [
  ['Stay hydrated', 'Drink water regularly through the day.'],
  ['Sleep well', 'Most adults need 7 to 9 hours of sleep.'],
  ['Stay active', 'Aim for about 150 minutes of moderate activity a week.'],
];

export default function Care({ user }) {
  const [reports, setReports] = useState([]);
  const [error, setError] = useState('');
  useEffect(() => { if (user) api('/reports/mine').then(setReports).catch(e => setError(e.message)); }, [user]);

  return (
    <>
      <section className="wrap">
        <h2>Health Tips</h2>
        <div className="grid">
          {tips.map(([title, text]) => <article className="card" key={title}><h3>{title}</h3><p>{text}</p></article>)}
        </div>
      </section>
      <Bmi />
      <section className="wrap medium">
        <h2>My Reports</h2>
        {!user && <p className="card center"><a href="#login">Login</a> to see your reports.</p>}
        {error && <p className="note error">{error}</p>}
        {user && !error && reports.length === 0 && <p className="card center">No reports yet.</p>}
        {reports.map(r => (
          <article className="card gap" key={r._id}>
            <h3>{r.title}</h3>
            <small>{r.createdAt.slice(0, 10)}</small>
            <p>{r.notes}</p>
          </article>
        ))}
      </section>
    </>
  );
}
