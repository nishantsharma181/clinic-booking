import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';
import { Toast } from '../extras.jsx';

const blank = { name: '', email: '', password: '', role: 'doctor', doctorId: '' };

export default function Super({ onSettings }) {
  const [tab, setTab] = useState('users');
  const [users, setUsers] = useState([]);
  const [logins, setLogins] = useState([]);
  const [doctors, setDoctors] = useState([]);
  const [form, setForm] = useState(blank);
  const [site, setSite] = useState({ ...SITE });
  const [search, setSearch] = useState('');
  const [error, setError] = useState('');
  const [toast, setToast] = useState('');
  const load = () => Promise.all([api('/super/users'), api('/super/logins'), api('/doctors'), api('/super/settings')])
    .then(([u, l, d, s]) => { setUsers(u); setLogins(l); setDoctors(d); setSite(v => ({ ...v, ...s })); })
    .catch(e => setError(e.message));
  useEffect(() => { load(); }, []);

  async function run(path, method, body) {
    setError('');
    try {
      await api(path, { method, body });
      await load();
      setToast(`Saved at ${new Date().toLocaleTimeString()}`);
      return true;
    } catch (e) { setError(e.message); return false; }
  }
  async function create(e) {
    e.preventDefault();
    if (await run('/super/users', 'POST', form)) setForm(blank);
  }
  async function saveSite(e) {
    e.preventDefault();
    if (await run('/settings', 'PUT', site)) onSettings(await api('/settings').then(s => ({ ...site, certName: '', certQual: '', certRegNo: '', certValidTill: '', ...s })));
  }
  function reset(u) {
    const password = window.prompt(`New password for ${u.email} (8+ characters):`);
    if (password) run(`/super/users/${u._id}`, 'PATCH', { password });
  }
  const bind = (state, set, key) => ({ value: state[key] ?? '', onChange: e => set({ ...state, [key]: e.target.value }) });
  const shown = users.filter(u => `${u.name} ${u.email} ${u.role}`.toLowerCase().includes(search.toLowerCase()));
  const count = role => users.filter(u => u.role === role).length;
  const when = date => date ? new Date(date).toLocaleString('en-IN') : '—';

  return (
    <section className="wrap">
      <h2>Super Admin Panel</h2>
      {error && <p className="note error">{error}</p>}
      <div className="grid stats">
        {['patient', 'doctor', 'admin'].map(r => <div className="card center" key={r}><strong>{count(r)}</strong><p>{r}s</p></div>)}
      </div>
      <p className="center stats"><a className="btn outline" href="#admin">Bookings and services</a> <a className="btn outline" href="#inventory">Inventory and orders</a> <a className="btn outline" href="#doctors">Doctors</a></p>
      <div className="tabs four stats">
        {[['users', 'All users'], ['add', 'Add account'], ['logins', 'Login history'], ['site', 'Website details']].map(([id, label]) =>
          <button type="button" key={id} className={tab === id ? 'choice selected' : 'choice'} onClick={() => setTab(id)}>{label}</button>)}
      </div>

      {tab === 'users' && <>
        <input className="search" placeholder="Search name, email or role" aria-label="Search users" value={search} onChange={e => setSearch(e.target.value)} />
        <div className="card table">
          <table>
            <thead><tr><th>Name</th><th>Role</th><th>Phone</th><th>Pincode</th><th>DOB</th><th>Last login</th><th>Action</th></tr></thead>
            <tbody>
              {shown.map(u => (
                <tr key={u._id}>
                  <td>{u.name}<small>{u.email}</small></td>
                  <td><span className="badge packed">{u.role}</span>{u.active === false && <span className="badge cancelled">blocked</span>}</td>
                  <td>{u.phone || '—'}</td><td>{u.pincode || '—'}</td><td>{u.dob || '—'}</td>
                  <td>{when(u.lastLogin)}</td>
                  <td>{u.role === 'superadmin' ? '—' : <>
                    <button className="btn outline" onClick={() => run(`/super/users/${u._id}`, 'PATCH', { active: u.active === false })}>{u.active === false ? 'Unblock' : 'Block'}</button>
                    <button className="btn outline" onClick={() => reset(u)}>New password</button>
                    <button className="btn outline danger" onClick={() => window.confirm(`Delete ${u.email}?`) && run(`/super/users/${u._id}`, 'DELETE')}>Delete</button>
                  </>}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </>}

      {tab === 'add' && (
        <form className="card stack medium narrow-form" onSubmit={create}>
          <label>Account type<select {...bind(form, setForm, 'role')}><option value="doctor">Doctor</option><option value="admin">Admin</option></select></label>
          {form.role === 'doctor' && <label>Doctor profile<select required {...bind(form, setForm, 'doctorId')}><option value="">Choose</option>{doctors.map(d => <option key={d._id} value={d._id}>{d.name} — {d.specialty}</option>)}</select></label>}
          <label>Name<input required maxLength={60} {...bind(form, setForm, 'name')} /></label>
          <label>Email<input type="email" required {...bind(form, setForm, 'email')} /></label>
          <label>Password<input type="password" required minLength={8} autoComplete="new-password" {...bind(form, setForm, 'password')} /></label>
          <button className="btn big">Create account</button>
          <p className="muted small">To add a new doctor profile first, open the Doctors page.</p>
        </form>
      )}

      {tab === 'logins' && (
        <div className="card table">
          <table>
            <thead><tr><th>Email</th><th>Login type</th><th>Result</th><th>Time</th></tr></thead>
            <tbody>{logins.map(l => <tr key={l._id}><td>{l.email}</td><td>{l.role}</td><td><span className={`badge ${l.ok ? 'confirmed' : 'cancelled'}`}>{l.ok ? 'success' : 'failed'}</span></td><td>{when(l.at)}</td></tr>)}</tbody>
          </table>
          {logins.length === 0 && <p className="muted">No logins yet.</p>}
        </div>
      )}

      {tab === 'site' && (
        <form className="card stack medium narrow-form" onSubmit={saveSite}>
          <label>Phone<input required pattern="\d{10}" {...bind(site, setSite, 'phone')} /></label>
          <label>Email<input type="email" required {...bind(site, setSite, 'email')} /></label>
          <label>Address (map isi se banta hai)<input required maxLength={200} {...bind(site, setSite, 'address')} /></label>
          <label>Hours<input required maxLength={60} {...bind(site, setSite, 'hours')} /></label>
          <label>Top notice (khali chhod sakte hain)<input maxLength={200} {...bind(site, setSite, 'notice')} /></label>
          <h3>Registration</h3>
          <label>Hospital registration number<input maxLength={100} {...bind(site, setSite, 'regNo')} /></label>
          <label>GST number<input maxLength={20} {...bind(site, setSite, 'gstNo')} /></label>
          <label>Empanelment (comma separated, only real ones)<input maxLength={200} {...bind(site, setSite, 'empanel')} /></label>
          <h3>Social links</h3>
          {['facebook', 'instagram', 'youtube'].map(k => <label key={k}>{k[0].toUpperCase() + k.slice(1)} link<input type="url" placeholder="https://..." {...bind(site, setSite, k)} /></label>)}
          <h3>Pharmacist certificate</h3>
          <p className="muted small">Shown on the website only while it is valid. Add it only with the pharmacist's permission.</p>
          <label>Name<input maxLength={60} {...bind(site, setSite, 'certName')} /></label>
          <label>Qualification<input maxLength={60} {...bind(site, setSite, 'certQual')} /></label>
          <label>Registration number<input maxLength={60} {...bind(site, setSite, 'certRegNo')} /></label>
          <label>Valid till<input type="date" {...bind(site, setSite, 'certValidTill')} /></label>
          <button className="btn big">Save website details</button>
        </form>
      )}
      <Toast text={toast} />
    </section>
  );
}
