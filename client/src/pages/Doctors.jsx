import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Avatar, Skeleton, Stars } from '../extras.jsx';
import { SymptomHelper } from '../widgets.jsx';

// photo link ho to wahi, warna public/doctors/<surname>.jpg, warna illustration
function Photo({ d, i }) {
  const [failed, setFailed] = useState(false);
  const src = d.photo || `/doctors/${d.name.trim().split(/\s+/).pop().toLowerCase()}.jpg`;
  return failed ? <Avatar i={i} /> : <img className="avatar" src={src} alt={`${d.name} (photo)`} onError={() => setFailed(true)} />;
}

export default function Doctors({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState(null);
  const [query, setQuery] = useState(() => sessionStorage.getItem('speciality') || '');
  useEffect(() => {
    sessionStorage.removeItem('speciality');
    const pick = e => { setQuery(e.detail); sessionStorage.removeItem('speciality'); };
    window.addEventListener('speciality', pick);
    return () => window.removeEventListener('speciality', pick);
  }, []);
  const [error, setError] = useState('');
  const load = () => api('/doctors').then(setItems).catch(e => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);
  const admin = ['admin', 'superadmin'].includes(user?.role);
  function edit(d) {
    const fee = window.prompt('Fee ₹', d.fee);
    if (fee === null) return;
    const timing = window.prompt('Timing', d.timing);
    if (timing) api(`/doctors/${d._id}`, { method: 'PATCH', body: { fee: Number(fee), timing } }).then(load).catch(e => setError(e.message));
  }

  async function add(e) {
    e.preventDefault();
    const form = e.target;
    try {
      await api('/doctors', { method: 'POST', body: Object.fromEntries(new FormData(form)) });
      form.reset();
      load();
    } catch (err) { setError(err.message); }
  }
  const remove = id => window.confirm('Delete this doctor?') &&
    api(`/doctors/${id}`, { method: 'DELETE' }).then(load).catch(e => setError(e.message));

  const shown = items.filter(d => `${d.name} ${d.specialty}`.toLowerCase().includes(query.toLowerCase()));

  return (
    <section className="wrap">
      <h2>Our Doctors</h2>
      <SymptomHelper />
      <input className="search" placeholder="Search by name or speciality" aria-label="Search doctors" value={query} onChange={e => setQuery(e.target.value)} />
      {error && <p className="note error">{error}</p>}
      {admin && (
        <form className="card fields" onSubmit={add}>
          <input name="name" placeholder="Name" required />
          <input name="specialty" placeholder="Speciality" required />
          <input name="experience" type="number" min="0" placeholder="Experience (years)" />
          <input name="fee" type="number" min="0" placeholder="Fee ₹" required />
          <input name="timing" placeholder="Timing" />
          <input name="phone" placeholder="Phone" />
          <input name="about" placeholder="About" />
          <input name="photo" type="url" placeholder="Photo link" />
          <button className="btn">Add doctor</button>
        </form>
      )}
      <div className="grid">
        {loading && <Skeleton />}
        {shown.map(d => (
          <article className="card center" key={d._id}>
            <Photo d={d} i={items.indexOf(d)} />
            <h3>{d.name}</h3>
            <p>{d.specialty} · {d.experience} years</p>
            <p>{d.ratings ? <><Stars n={d.stars} /> {d.stars} ({d.ratings})</> : <small>No ratings yet</small>}</p>
            <p>{d.timing}</p>
            {d.phone && <p><a href={`tel:${d.phone}`}>{d.phone}</a></p>}
            <p>{d.about}</p>
            <strong>₹{d.fee}</strong>
            <button className="btn outline" onClick={() => setProfile(d)}>View profile</button>
            <a className="btn" href="#book" onClick={() => sessionStorage.setItem('doctor', d._id)}>Book Appointment</a>
            {admin && <><button className="btn outline" onClick={() => edit(d)}>Edit</button><button className="btn outline danger" onClick={() => remove(d._id)}>Delete</button></>}
          </article>
        ))}
      </div>
      <a className="btn sticky-book" href="#book">Book Appointment</a>
      {profile && (
        <div className="popup" role="dialog" aria-label={profile.name}>
          <div className="card center stack">
            <h3>{profile.name}</h3>
            <p>{profile.specialty} · {profile.experience} years</p>
            <p>Timing: {profile.timing}</p>
            <p>{profile.about}</p>
            <strong>Fee ₹{profile.fee}</strong>
            <a className="btn" href="#book" onClick={() => sessionStorage.setItem('doctor', profile._id)}>Book Appointment</a>
            <button className="text" onClick={() => setProfile(null)}>Close</button>
          </div>
        </div>
      )}
    </section>
  );
}
