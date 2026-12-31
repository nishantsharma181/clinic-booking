import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { PayDemo } from '../widgets.jsx';

export default function Membership({ user }) {
  const [plans, setPlans] = useState([]);
  const [mine, setMine] = useState(null);
  const [pay, setPay] = useState(null);
  const [note, setNote] = useState(null);
  const showError = e => setNote({ type: 'error', text: e.message });
  useEffect(() => {
    api('/plans').then(setPlans).catch(showError);
    if (user?.role === 'patient') api('/me').then(m => setMine(m.plan)).catch(showError);
  }, []);
  async function join() {
    const plan = pay.name;
    setPay(null);
    try {
      const data = await api('/membership', { method: 'POST', body: { plan } });
      setMine(data);
      setNote({ type: 'success', text: `${data.name} membership is active till ${data.until}.` });
    } catch (e) { showError(e); }
  }
  return (
    <section className="wrap medium">
      <h2>Medicine Membership</h2>
      <p className="sub">Sample plans for demonstration. Discount applies to online medicine orders.</p>
      {mine && <p className="note success">Your plan: {mine.name}, valid till {mine.until}</p>}
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      <div className="grid gap">
        {plans.map(p => (
          <article className="card center" key={p.name}>
            <h3>{p.name}</h3>
            <strong>₹{p.price} / year</strong>
            <p>{`${p.discount}% off on medicine orders`}</p>
            {user?.role === 'patient'
              ? <button className="btn" disabled={mine?.name === p.name} onClick={() => setPay(p)}>{mine?.name === p.name ? 'Active' : 'Join'}</button>
              : <a className="btn" href="#login">Login as patient</a>}
          </article>
        ))}
      </div>
      {pay && <PayDemo amount={pay.price} onPaid={join} onClose={() => setPay(null)} />}
    </section>
  );
}
