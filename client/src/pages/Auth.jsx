import { useState } from 'react';
import { api } from '../api.js';
import { SITE } from '../site.js';
import { User, Steth, Grid, Shield, Calendar, File } from '../icons.jsx';

const portals = [['patient', User, 'Patient'], ['doctor', Steth, 'Doctor'], ['admin', Grid, 'Admin'], ['superadmin', Shield, 'Super Admin']];
const points = [
  [Calendar, 'Easy booking', 'Choose a doctor and a free slot'],
  [File, 'Your records', 'Prescriptions and reports'],
  [Shield, 'Private and secure', 'Passwords are stored hashed'],
];
const blank = { name: '', email: '', phone: '', pincode: '', dob: '', password: '', confirm: '' };
const today = new Date().toISOString().slice(0, 10);

export default function Auth({ onLogin, staff }) {
  const [portal, setPortal] = useState(staff ? 'doctor' : 'patient');
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState(blank);
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [busy, setBusy] = useState(false);
  const signup = isNew && portal === 'patient';
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });
  const title = portals.find(p => p[0] === portal)[2];

  async function submit(e) {
    e.preventDefault();
    if (signup && form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      onLogin(await api(`/auth/${signup ? 'register' : 'login'}`, { method: 'POST', body: { ...form, portal } }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }
  const field = (name, label, props) => <label>{label}<input name={name} value={form[name]} onChange={change} required {...props} /></label>;

  return (
    <section className="wrap auth">
      <aside>
        <h2>Your health,<br />one login away.</h2>
        {points.map(([Icon, head, text]) => (
          <div className="point" key={head}><span><Icon /></span><div><b>{head}</b><small>{text}</small></div></div>
        ))}
        <small>{SITE.address} · {SITE.phone}</small>
      </aside>
      <form className="stack" onSubmit={submit} onKeyUp={e => setCaps(e.getModifierState?.('CapsLock'))}>
        <div>
          <h1>{signup ? 'Create account' : staff ? 'Staff login' : 'Welcome back'}</h1>
          <p className="muted">{title} {signup ? 'sign up' : 'login'}</p>
        </div>
        {staff && <div className="portals">
          {portals.filter(p => p[0] !== 'patient').map(([id, Icon, name]) => (
            <button type="button" key={id} className={portal === id ? 'portal on' : 'portal'} aria-pressed={portal === id} onClick={() => { setPortal(id); setIsNew(false); setError(''); }}>
              <Icon size={19} />{name}
            </button>
          ))}
        </div>}
        {signup && field('name', 'Full name', { maxLength: 60, autoComplete: 'name' })}
        {field('email', 'Email', { type: 'email', autoComplete: 'email', placeholder: 'you@example.com' })}
        {signup && <div className="two">
          {field('phone', 'Phone number', { pattern: '\\d{10}', inputMode: 'numeric', maxLength: 10, title: '10 digits' })}
          {field('pincode', 'Pincode', { pattern: '[1-9]\\d{5}', inputMode: 'numeric', maxLength: 6, title: '6 digits' })}
        </div>}
        {signup && field('dob', 'Date of birth', { type: 'date', min: '1900-01-02', max: today })}
        {field('password', 'Password', { type: show ? 'text' : 'password', minLength: 8 })}
        {signup && field('confirm', 'Confirm password', { type: show ? 'text' : 'password' })}
        <button type="button" className="text" onClick={() => setShow(!show)}>{show ? 'Hide password' : 'Show password'}</button>
        {caps && <p className="muted">Caps Lock is on.</p>}
        {signup && form.password && <p className="muted">Password strength: {[/.{8}/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(form.password)).length < 3 ? 'can be stronger' : 'strong'}</p>}
        {error && <p className="note error" role="alert">{error}</p>}
        <button className="btn big" disabled={busy}>{busy ? 'Please wait...' : signup ? 'Sign up' : 'Sign in'}</button>
        {portal === 'patient'
          ? <button type="button" className="text" onClick={() => { setIsNew(!isNew); setError(''); }}>{isNew ? 'Already registered? Sign in' : 'New patient? Create an account'}</button>
          : <p className="muted center small">{title} accounts are created by the clinic. There is no sign up.</p>}
      </form>
    </section>
  );
}
