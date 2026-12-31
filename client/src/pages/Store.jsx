import { useEffect, useState } from 'react';
import { api } from '../api.js';
import { PayDemo } from '../widgets.jsx';
import { RxUpload } from '../rxupload.jsx';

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
  const [category, setCategory] = useState('');
  const [avail, setAvail] = useState('all');
  const [sort, setSort] = useState('name');
  const [percent, setPercent] = useState(0);
  useEffect(() => {
    if (!user) return;
    Promise.all([api('/me'), api('/plans')]).then(([me, plans]) => setPercent(plans.find(p => p.name === me.plan?.name)?.discount || 0)).catch(() => {});
  }, [user]);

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

  const discount = Math.round(total * percent / 100);
  const payable = total - discount;
  const categories = [...new Set(items.map(m => m.category))].sort();
  const shown = items
    .filter(m => m.name.toLowerCase().includes(search.toLowerCase()) && (!category || m.category === category)
      && (avail === 'all' || (avail === 'online' ? !m.rx && m.stock > 0 : m.rx)))
    .sort((a, b) => (sort === 'low' ? a.price - b.price : sort === 'high' ? b.price - a.price : a.name.localeCompare(b.name)));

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
      <div className="filters">
        <input aria-label="Search medicines" placeholder="Search medicines..." value={search} onChange={e => setSearch(e.target.value)} />
        <select aria-label="Category" value={category} onChange={e => setCategory(e.target.value)}>
          <option value="">All categories</option>
          {categories.map(c => <option key={c}>{c}</option>)}
        </select>
        <select aria-label="Availability" value={avail} onChange={e => setAvail(e.target.value)}>
          <option value="all">All medicines</option>
          <option value="online">Can order online</option>
          <option value="rx">Needs prescription</option>
        </select>
        <select aria-label="Sort" value={sort} onChange={e => setSort(e.target.value)}>
          <option value="name">Name A-Z</option>
          <option value="low">Price: low to high</option>
          <option value="high">Price: high to low</option>
        </select>
      </div>
      {note && <p className={`note ${note.type}`} role="status">{note.text}</p>}
      <div className="grid gap">
        {shown.map(m => (
          <article className="card med" key={m._id}>
            <span className={`badge ${m.rx ? 'pending' : m.stock ? 'confirmed' : 'cancelled'}`}>{m.rx ? 'Prescription needed' : m.stock ? 'Order online' : 'Out of stock'}</span>
            <h3>{m.name}</h3>
            <p>{m.category}</p>
            <strong>₹{m.price}</strong>
            <div className="med-foot">
              {m.rx ? <a href="#store" onClick={e => { e.preventDefault(); document.getElementById('rx')?.scrollIntoView({ behavior: 'smooth' }); }}>Upload prescription or visit store</a>
                : m.stock > 0 && <div className="actions">
                  <button type="button" className="btn outline" aria-label={`Remove ${m.name}`} onClick={() => setQty(m._id, (cart[m._id] || 0) - 1)}>−</button>
                  <b>{cart[m._id] || 0}</b>
                  <button type="button" className="btn outline" aria-label={`Add ${m.name}`} onClick={() => setQty(m._id, Math.min((cart[m._id] || 0) + 1, m.stock))}>+</button>
                </div>}
            </div>
          </article>
        ))}
      </div>
      {items.length > 0 && !shown.length && <p className="card center gap">No medicine matches these filters.</p>}
      <p className="center gap"><a href="#membership">Medicine membership</a> · <a href="#reminder">Set a medicine reminder</a></p>
      <RxUpload user={user} />
      {chosen.length > 0 && (
        <button type="button" className="btn cartbar" onClick={() => document.getElementById('cart')?.scrollIntoView({ behavior: 'smooth' })}>
          {`Cart: ${chosen.reduce((n, m) => n + cart[m._id], 0)} item(s) · ₹${payable} →`}
        </button>
      )}

      {chosen.length > 0 && (
        <form id="cart" className="card stack gap med" onSubmit={order}>
          <h3>Your Cart</h3>
          {chosen.map(m => <p key={m._id}>{m.name} × {cart[m._id]} = ₹{m.price * cart[m._id]}</p>)}
          {discount > 0 && <p>Member discount ({percent}%): −₹{discount}</p>}
          <strong>Total: ₹{payable}</strong>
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
            <button className="btn big" disabled={busy}>{busy ? 'Placing...' : payment === 'demo' ? `Pay ₹${payable}` : 'Place Order'}</button>
          </> : <a className="btn big" href="#login">Login to order</a>}
        </form>
      )}

      {paying && <PayDemo amount={payable} onPaid={place} onClose={() => setPaying(false)} />}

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
