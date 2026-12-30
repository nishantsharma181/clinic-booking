import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Skeleton } from '../extras.jsx';
import { DoctorCard } from '../parts.jsx';
import { SymptomHelper } from '../widgets.jsx';

export default function Doctors({ user }) {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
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
      <div className="docs">
        {loading && <Skeleton />}
        {shown.map(d => (
          <DoctorCard d={d} key={d._id}>
            {admin && <><button className="btn outline" onClick={() => edit(d)}>Edit</button><button className="btn outline danger" onClick={() => remove(d._id)}>Delete</button></>}
          </DoctorCard>
        ))}
      </div>
    </section>
  );
}
