import { useState } from 'react';
import { api } from '../api.js';
import { Scene } from '../extras.jsx';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '', confirm: '' });
  const [error, setError] = useState('');
  const [show, setShow] = useState(false);
  const [caps, setCaps] = useState(false);
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
    if (isNew && form.password !== form.confirm) return setError('Passwords do not match.');
    setBusy(true);
    setError('');
    try {
      onLogin(await api(`/auth/${isNew ? 'register' : 'login'}`, { method: 'POST', body: form }));
    } catch (err) {
      setError(err.message);
      setBusy(false);
    }
  }

  return (
    <section className="wrap auth">
      <aside>
        <h2>Your health, one login away</h2>
        <p>✓ Choose your doctor</p><p>✓ Book a free time slot</p><p>✓ Track your appointments</p>
        <Scene />
      </aside>
      <form className="card stack" onSubmit={submit} onKeyUp={e => setCaps(e.getModifierState?.('CapsLock'))}>
        <div className="tabs">
          {[['Login', false], ['Sign up', true]].map(([t, v]) => <button type="button" key={t} className={isNew === v ? 'choice selected' : 'choice'} onClick={() => { setIsNew(v); setError(''); }}>{t}</button>)}
        </div>
        <h2>{isNew ? 'Create account' : 'Welcome back'}</h2>
        <p className="muted center">Login to book appointments and see your bookings.</p>
        {isNew && <label>Full name<input name="name" value={form.name} onChange={change} maxLength={60} required /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
        <label>Password<input name="password" type={show ? 'text' : 'password'} value={form.password} onChange={change} minLength={8} required /></label>
        <button type="button" className="text" onClick={() => setShow(!show)}>{show ? 'Hide password' : 'Show password'}</button>
        {isNew && <label>Confirm password<input name="confirm" type={show ? 'text' : 'password'} value={form.confirm} onChange={change} required /></label>}
        {caps && <p className="muted">Caps Lock is on.</p>}
        {isNew && form.password && <p className="muted">Password strength: {[/.{8}/, /\d/, /[^A-Za-z0-9]/].filter(r => r.test(form.password)).length < 3 ? 'can be stronger' : 'strong'}</p>}
        {error && <p className="note error" role="alert">{error}</p>}
        <button className="btn big" disabled={busy}>{busy ? 'Please wait...' : isNew ? 'Sign up' : 'Login'}</button>
        <button type="button" className="text" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'Already registered? Login' : 'New here? Create an account'}
        </button>
      </form>
    </section>
  );
}
