import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { Toast } from '../extras.jsx';
import { RELATIONS } from '../data.js';

const blank = { name: '', relation: '', age: '' };

export default function Profile() {
  const [me, setMe] = useState(null);
  const [form, setForm] = useState(null);
  const [member, setMember] = useState(blank);
  const [toast, setToast] = useState('');
  const [error, setError] = useState('');
  const apply = data => { setMe(data); setForm({ name: data.name, phone: data.phone, pincode: data.pincode }); };
  useEffect(() => { api('/me').then(apply).catch(e => setError(e.message)); }, []);
  async function run(path, method, body, message) {
    setError('');
    try { apply(await api(path, { method, body })); setToast(message); return true; }
    catch (e) { setError(e.message); return false; }
  }
  const field = (state, set, key) => ({ value: state[key], onChange: e => set({ ...state, [key]: e.target.value }) });
  async function add(e) {
    e.preventDefault();
    if (await run('/me/family', 'POST', member, 'Member added')) setMember(blank);
  }
  if (!me) return <section className="wrap medium"><p className="card center">{error || 'Loading...'}</p></section>;
  return (
    <section className="wrap medium">
      <h2>My Profile</h2>
      {error && <p className="note error" role="alert">{error}</p>}
      <form className="card stack" onSubmit={e => { e.preventDefault(); run('/me', 'PATCH', form, 'Profile saved'); }}>
        <p>{me.email}{me.dob && <span>{`Born ${me.dob}`}</span>}</p>
        <label>Full name<input required maxLength={60} {...field(form, setForm, 'name')} /></label>
        <div className="two">
          <label>Phone<input required pattern="\d{10}" maxLength={10} {...field(form, setForm, 'phone')} /></label>
          <label>Pincode<input required pattern="[1-9]\d{5}" maxLength={6} {...field(form, setForm, 'pincode')} /></label>
        </div>
        <button className="btn">Save</button>
      </form>

      <h2 className="gap">Family Members</h2>
      {me.family.length === 0 && <p className="card center">No members yet. Add one to book for them.</p>}
      {me.family.map(f => (
        <div className="card row" key={f._id || f.name}>
          <div><h3>{f.name}</h3><p>{f.relation} · {f.age} years</p></div>
          <button className="btn outline danger" onClick={() => window.confirm(`Remove ${f.name}?`) && run(`/me/family/${f._id}`, 'DELETE', undefined, 'Removed')}>Remove</button>
        </div>
      ))}
      <form className="card inline gap" onSubmit={add}>
        <input aria-label="Member name" placeholder="Name" required maxLength={60} {...field(member, setMember, 'name')} />
        <select aria-label="Relation" required {...field(member, setMember, 'relation')}>
          <option value="">Relation</option>
          {RELATIONS.map(r => <option key={r} value={r}>{r}</option>)}
        </select>
        <input aria-label="Age" type="number" min="0" max="120" placeholder="Age" required {...field(member, setMember, 'age')} />
        <button className="btn">Add member</button>
      </form>
      <Toast text={toast} />
    </section>
  );
}
