import { useState } from 'react';
import { api } from '../api.js';

export default function Auth({ onLogin }) {
  const [isNew, setIsNew] = useState(false);
  const [form, setForm] = useState({ name: '', email: '', password: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const change = e => setForm({ ...form, [e.target.name]: e.target.value });

  async function submit(e) {
    e.preventDefault();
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
    <section className="wrap narrow">
      <form className="card stack" onSubmit={submit}>
        <h2>{isNew ? 'Create account' : 'Welcome back'}</h2>
        {isNew && <label>Full name<input name="name" value={form.name} onChange={change} maxLength={60} required /></label>}
        <label>Email<input name="email" type="email" value={form.email} onChange={change} required /></label>
        <label>Password<input name="password" type="password" value={form.password} onChange={change} minLength={8} required /></label>
        {error && <p className="note error" role="alert">{error}</p>}
        <button className="btn big" disabled={busy}>{busy ? 'Please wait...' : isNew ? 'Sign up' : 'Login'}</button>
        <button type="button" className="text" onClick={() => { setIsNew(!isNew); setError(''); }}>
          {isNew ? 'Already registered? Login' : 'New here? Create an account'}
        </button>
      </form>
    </section>
  );
}
