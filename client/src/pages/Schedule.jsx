import { useDoctors, bookDoctor } from '../parts.jsx';
import { day } from '../data.js';

const NAMES = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

export default function Schedule() {
  const { doctors, error } = useDoctors();
  // aaj se agle 7 din, taaki chhutti bhi dikhe
  const week = [0, 1, 2, 3, 4, 5, 6].map(n => {
    const date = day(n);
    return { date, weekday: new Date(`${date}T00:00:00Z`).getUTCDay() };
  });
  return (
    <section className="wrap">
      <h2>Doctor Timing</h2>
      <p className="sub">Day-wise timing of each doctor. Booking is closed on off days.</p>
      {error && <p className="note error">{error}</p>}
      {!doctors && <p className="muted center">Loading...</p>}
      {doctors && (
        <div className="card table schedule">
          <table>
            <thead><tr><th>Doctor</th>{week.map(w => <th key={w.date}><span>{NAMES[w.weekday]}</span><small>{w.date.slice(8)}/{w.date.slice(5, 7)}</small></th>)}</tr></thead>
            <tbody>
              {doctors.map(d => (
                <tr key={d._id}>
                  <td><a href="#book" onClick={() => bookDoctor(d._id)}>{d.name}</a><small>{d.specialty}</small></td>
                  {week.map(w => (
                    <td key={w.date}>
                      {d.leaves?.includes(w.date) ? <span className="off-day">Leave</span>
                        : d.offDays?.includes(w.weekday) ? <span className="off-day">Off</span>
                        : <small>{d.timing}</small>}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}
    </section>
  );
}
