import { useState } from 'react';
import { SITE } from './site.js';

// ---------- Symptom se department (salah nahi, sirf raasta) ----------
const symptoms = [
  ['Fever', 'General Physician'], ['Cough or cold', 'General Physician'], ['Headache', 'General Physician'], ['Stomach pain', 'General Physician'],
  ['Tooth pain', 'Dentist'], ['Bleeding gums', 'Dentist'], ['Skin rash', 'Dermatologist'], ['Acne', 'Dermatologist'], ['Hair fall', 'Dermatologist'],
  ['Child is unwell', 'Pediatrician'], ['Eye redness', 'Ophthalmologist'], ['Back or joint pain', 'Physiotherapist'], ['Period problem', 'Gynecologist'], ['High BP', 'Cardiologist'],
  ['Chest pain or breathing trouble', 'urgent'],
];
export function SymptomHelper() {
  const [pick, setPick] = useState(null);
  return (
    <section className="wrap medium">
      <div className="card center">
        <h3>Not sure which doctor? Tap your problem</h3>
        <div className="chips">
          {symptoms.map(s => <button type="button" key={s[0]} className={pick === s ? 'choice selected' : 'choice'} onClick={() => setPick(s)}>{s[0]}</button>)}
        </div>
        {pick && (pick[1] === 'urgent'
          ? <p className="note error" role="alert">This can be an emergency. Do not wait for a booking. <a href="tel:112">Call 112 now</a>.</p>
          : <p role="status">Suggested department: <b>{pick[1]}</b><br />
              <a className="btn" href="#doctors" onClick={() => { sessionStorage.setItem('speciality', pick[1]); window.dispatchEvent(new CustomEvent('speciality', { detail: pick[1] })); }}>See {pick[1]} doctors</a></p>)}
        <p className="muted small">This is only a guide, not medical advice.</p>
      </div>
    </section>
  );
}

// ---------- Simple help chat (tay sawal-jawab, AI nahi) ----------
const faq = () => [
  ['Book appointment', /book|appoint|slot|time/, 'Login as Patient, then choose doctor, service, date and time.', 'book'],
  ['Medicines', /medic|order|deliver|davai|dawa/, 'Order from the medicine store. Pay cash on delivery or use the demo payment.', 'store'],
  ['Timings', /hour|open|timing|close/, `We are open ${SITE.hours}.`, ''],
  ['Contact', /contact|phone|call|address|where|email/, `Phone ${SITE.phone}, ${SITE.email}, ${SITE.address}.`, 'info'],
  ['Cancel booking', /cancel/, 'Open My Appointments and press Cancel.', 'my'],
  ['Emergency', /emergency|chest|breath|accident|urgent/, 'In an emergency call 112 right away.', ''],
];
export function Chat() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  function ask(q, found) {
    const list = faq();
    const hit = found || [...list].reverse().find(f => f[1].test(q.toLowerCase()));
    setLog(l => [...l.slice(-7), { q, a: hit ? hit[2] : `I can answer only common questions. Please call ${SITE.phone}.`, page: hit?.[3] }]);
    setText('');
  }
  return (
    <>
      {open && (
        <div className="chat card" role="dialog" aria-label="Help chat">
          <div className="chat-top"><b>Help</b><button type="button" className="text" aria-label="Close chat" onClick={() => setOpen(false)}>✕</button></div>
          <div className="chat-log" aria-live="polite">
            <p className="bot">Hello! Pick a question or type one.</p>
            {log.map((m, i) => <div key={i}><p className="me">{m.q}</p><p className="bot">{m.a} {m.page && <a href={`#${m.page}`}>Open →</a>}</p></div>)}
          </div>
          <div className="chips">{faq().map(f => <button type="button" className="choice" key={f[0]} onClick={() => ask(f[0], f)}>{f[0]}</button>)}</div>
          <form onSubmit={e => { e.preventDefault(); if (text.trim()) ask(text.trim()); }}>
            <input aria-label="Your question" placeholder="Type your question" value={text} maxLength={120} onChange={e => setText(e.target.value)} />
          </form>
        </div>
      )}
      <button type="button" className="helper" aria-label="Help chat" aria-expanded={open} onClick={() => setOpen(!open)} title="Help"><b>?</b></button>
    </>
  );
}

// ---------- Demo payment: koi card/UPI detail nahi maangi jati ----------
export function PayDemo({ amount, onPaid, onClose }) {
  const [method, setMethod] = useState('UPI');
  const [state, setState] = useState('');
  function pay() {
    setState('wait');
    setTimeout(onPaid, 1200);
  }
  return (
    <div className="popup" role="dialog" aria-label="Demo payment">
      <div className="card center stack pay">
        <span className="tag">DEMO — no real money</span>
        <h3>Pay ₹{amount}</h3>
        <div className="tabs three">
          {['UPI', 'Card', 'Net Banking'].map(m => <button type="button" key={m} className={method === m ? 'choice selected' : 'choice'} onClick={() => setMethod(m)}>{m}</button>)}
        </div>
        <p className="muted">This is a test screen for {method}. Do not enter any bank details.</p>
        {state === 'fail' && <p className="note error" role="alert">Demo payment failed. Try again.</p>}
        <button type="button" className="btn big" disabled={state === 'wait'} onClick={pay}>{state === 'wait' ? 'Processing...' : 'Test successful payment'}</button>
        <button type="button" className="text" disabled={state === 'wait'} onClick={() => setState('fail')}>Test failed payment</button>
        <button type="button" className="text" disabled={state === 'wait'} onClick={onClose}>Cancel</button>
      </div>
    </div>
  );
}

// ---------- Inventory alerts ----------
const day = n => new Date(Date.now() + 5.5 * 3600000 + n * 86400000).toISOString().slice(0, 10);
export function stockAlerts(items) {
  return [
    ['Out of stock', 'red', items.filter(m => m.stock === 0)],
    ['Expired', 'red', items.filter(m => m.expiry < day(0))],
    ['Low stock', 'yellow', items.filter(m => m.stock > 0 && m.stock <= (m.lowAt ?? 10))],
    ['Expiring within 60 days', 'orange', items.filter(m => m.expiry >= day(0) && m.expiry <= day(60))],
  ].filter(([, , list]) => list.length);
}
export function Alerts({ items }) {
  const list = stockAlerts(items);
  if (!list.length) return items.length ? <p className="note success">All medicines are in stock and in date.</p> : null;
  return (
    <div className="alerts" role="alert">
      {list.map(([title, color, meds]) => (
        <div className={`alert ${color}`} key={title}>
          <b>⚠ {title} ({meds.length})</b>
          <span>{meds.map(m => `${m.name} (${title.includes('xpir') ? m.expiry : `${m.stock} left`})`).join(', ')}</span>
        </div>
      ))}
    </div>
  );
}
