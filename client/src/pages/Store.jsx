import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { PayDemo } from '../widgets.jsx';

export default function Store({ user }) {
  const [items, setItems] = useState([]);
  const [orders, setOrders] = useState([]);
  const [cart, setCart] = useState({});
  const [search, setSearch] = useState('');
  const [form, setForm] = useState({ phone: '', address: '' });
  const [note, setNote] = useState(null);
  const [busy, setBusy] = useState(false);
  const [location, setLocation] = useState(null);
  const [locating, setLocating] = useState(false);
  const [payment, setPayment] = useState('cod');
  const [paying, setPaying] = useState(false);

  function findMe() {
    if (!navigator.geolocation) return setNote({ type: 'error', text: 'Location is not supported. Type your address.' });
    setLocating(true);
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => { setLocation({ lat: coords.latitude, lng: coords.longitude }); setLocating(false); },
      () => { setNote({ type: 'error', text: 'Could not get location. Type your address.' }); setLocating(false); },
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
  const showError = e => setNote({ type: 'error', text: e.message });
  const load = () => {
    api('/medicines').then(setItems).catch(showError);
    if (user) api('/orders/mine').then(setOrders).catch(showError);
  };
  useEffect(load, [user]);

  const setQty = (id, qty) => setCart(c => ({ ...c, [id]: Math.max(0, Math.min(10, qty)) }));
  const chosen = items.filter(m => cart[m._id] > 0);
  const total = chosen.reduce((sum, m) => sum + m.price * cart[m._id], 0);

  function order(e) {
    e.preventDefault();
    if (payment === 'demo') setPaying(true);
    else place();
  }
  async function place() {
    setPaying(false);
    setBusy(true);
    try {
      const body = { ...form, location, payment, items: chosen.map(m => ({ id: m._id, qty: cart[m._id] })) };
      await api('/orders', { method: 'POST', body });
      setCart({});
      setLocation(null);
      setNote({ type: 'success', text: payment === 'demo' ? 'Order placed with demo payment.' : 'Order placed. Pay cash on delivery.' });
    } catch (err) { showError(err); }
    load();
    setBusy(false);
  }
  // purane order ki dawa cart me; jo ab nahi mil sakti wo chhoot jati hai
  function again(o) {
    const next = {};
    let skipped = 0;
    for (const i of o.items) {
      const m = items.find(x => x._id === i.medicine && !x.rx && x.stock > 0);
      if (m) next[m._id] = Math.min(i.qty, m.stock, 10); else skipped += 1;
    }
    setCart(next);
    setForm({ phone: o.phone || '', address: o.address || '' });
    setNote(Object.keys(next).length
      ? { type: 'success', text: `Added to cart${skipped ? `, ${skipped} item(s) not available` : ''}. Check and place the order.` }
      : { type: 'error', text: 'These medicines are not available now.' });
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }
  const cancel = id => api(`/orders/${id}`, { method: 'PATCH', body: { status: 'cancelled' } }).then(load).catch(showError);

  return (
    <section className="wrap">
      <h2>Online Medicine Store</h2>
      <input aria-label="Search medicines" placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} />
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      <div className="grid gap">
        {items.filter(m => m.name.toLowerCase().includes(search.toLowerCase())).map(m => (
          <article className="card" key={m._id}>
            <h3>{m.name}</h3>
            <p>{m.category}</p>
            <strong>₹{m.price}</strong>
            {m.rx ? <p className="badge pending">Prescription needed: visit store</p>
              : m.stock === 0 ? <p className="badge cancelled">Out of stock</p>
              : <div className="actions">
                  <button className="btn outline" aria-label={`Remove ${m.name}`} onClick={() => setQty(m._id, (cart[m._id] || 0) - 1)}>−</button>
                  <b>{cart[m._id] || 0}</b>
                  <button className="btn outline" aria-label={`Add ${m.name}`} onClick={() => setQty(m._id, Math.min((cart[m._id] || 0) + 1, m.stock))}>+</button>
                </div>}
          </article>
        ))}
      </div>

      {chosen.length > 0 && (
        <form className="card stack gap" onSubmit={order}>
          <h3>Your Cart</h3>
          {chosen.map(m => <p key={m._id}>{m.name} × {cart[m._id]} = ₹{m.price * cart[m._id]}</p>)}
          <strong>Total: ₹{total}</strong>
          {user ? <>
            <input aria-label="Phone" placeholder="10-digit phone" pattern="\d{10}" value={form.phone} onChange={e => setForm({ ...form, phone: e.target.value })} required />
            <input aria-label="Address" placeholder="Full delivery address" minLength={10} maxLength={300} value={form.address} onChange={e => setForm({ ...form, address: e.target.value })} required />
            <button type="button" className="btn outline" onClick={findMe} disabled={locating}>
              {locating ? 'Finding...' : location ? '✓ Location added' : 'Use my location'}
            </button>
            {location && <a href={`https://www.google.com/maps?q=${location.lat},${location.lng}`} target="_blank" rel="noreferrer">Check my location on map</a>}
            <div className="tabs">
              {[['cod', 'Cash on delivery'], ['demo', 'Online (Demo)']].map(([id, label]) => <button type="button" key={id} className={payment === id ? 'choice selected' : 'choice'} onClick={() => setPayment(id)}>{label}</button>)}
            </div>
            <button className="btn big" disabled={busy}>{busy ? 'Placing...' : payment === 'demo' ? `Pay ₹${total}` : 'Place Order'}</button>
          </> : <a className="btn big" href="#login">Login to order</a>}
        </form>
      )}

      {paying && <PayDemo amount={total} onPaid={place} onClose={() => setPaying(false)} />}

      {user && orders.length > 0 && <>
        <h2 className="gap">My Orders</h2>
        {orders.map(o => (
          <article className="card row" key={o._id}>
            <div>
              <h3>₹{o.total} <small>{o.payment === 'demo' ? 'Demo paid' : 'Cash on delivery'}</small></h3>
              <p>{o.items.map(i => `${i.name} × ${i.qty}`).join(', ')}</p>
              {o.status !== 'cancelled' && (
                <ol className="progress track">
                  {['placed', 'packed', 'delivered'].map((step, n) => (
                    <li key={step} className={n <= ['placed', 'packed', 'delivered'].indexOf(o.status) ? 'ok' : ''}>{step}</li>
                  ))}
                </ol>
              )}
            </div>
            <div className="actions">
              <span className={`badge ${o.status}`}>{o.status}</span>
              <button className="btn outline" onClick={() => again(o)}>Order again</button>
              {o.status === 'placed' && <button className="btn outline danger" onClick={() => cancel(o._id)}>Cancel</button>}
            </div>
          </article>
        ))}
      </>}
    </section>
  );
}
