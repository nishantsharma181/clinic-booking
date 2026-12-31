import { useEffect, useRef, useState } from 'react';
import { SITE } from './site.js';
import { SPECIALITIES } from './data.js';
import { Chat as ChatIcon } from './icons.jsx';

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

// ---------- Help chat (tay sawal-jawab, AI nahi). English, Hindi aur Hinglish ----------
// order zaroori hai: pehle wala match jeetta hai
const intents = () => [
  [/emergency|इमरजेंसी|ambulance|accident|chest|breath|saans|behosh|unconscious|bleeding heavily|khoon beh/, 'This can be an emergency. Call 112 or ambulance 108 right now.', ''],
  [/cancel|रद्द|radd/, 'Open My Appointments and press Cancel.', 'my'],
  [/reschedule|change.*(time|date)|(time|date|samay|tarikh).*(badal|change)|बदल/, 'Open My Appointments and press Reschedule.', 'my'],
  [/remind|yaad|रिमाइंडर/, 'Set a daily medicine alarm on the reminder page.', 'reminder'],
  [/member|discount|छूट/, 'Medicine membership gives a discount on online orders.', 'membership'],
  [/prescription|parcha|parchi|पर्ची/, 'You can upload a prescription photo on the Medicines page.', 'store'],
  [/report|रिपोर्ट/, 'Your reports are on the Patient Care page after login.', 'care'],
  [/medic|order|deliver|davai|dawai|dawa|goli|दवा/, 'Order from the Medicines page. Pay cash on delivery or use the demo payment.', 'store'],
  [/checkup|check up|package|test|jaanch|janch|जाँच|जांच/, 'See our health checkup packages.', 'checkup'],
  [/family|mother|father|child ke liye|mummy|papa|bachch|परिवार/, 'Add family members in your Profile, then choose them while booking.', 'profile'],
  [/fee|price|charge|cost|kitne|paisa|paise|फीस/, 'Each doctor\'s fee is shown on the Doctors page.', 'doctors'],
  [/sign ?up|register|account|खाता/, 'Press Login, then "Create an account".', 'login'],
  [/password/, 'If you forgot your password, please call the clinic.', 'info'],
  [/book|appoint|slot|milna|dikhana|अपॉइंट|बुक/, 'Login as Patient, then choose doctor, service, date and time.', 'book'],
  [/hour|open|timing|close|kab|khul|band|समय/, `OPD is ${SITE.hours}. Emergency help is 24x7: call 112.`, ''],
  [/contact|phone|number|call|address|where|kahan|kaha|email|pata|पता|फोन/, `Phone ${SITE.phone}, ${SITE.email}, ${SITE.address}.`, 'info'],
  [/doctor|daktar|डॉक्टर/, 'See all doctors with timing and fee.', 'doctors'],
  [/thank|dhanyavad|shukriya|धन्यवाद/, 'You are welcome. Take care.', ''],
  [/^(hi|hello|hey|namaste|namaskar|hii+|नमस्ते)\b/, 'Hello! Ask me about booking, medicines, timings or your problem.', ''],
];
const problems = [
  [/fever|bukhar|bukhaar|cough|khansi|cold|jukam|headache|sir dard|stomach|pet dard|बुखार|खांसी/, 'general'],
  [/tooth|teeth|dant|daant|gum|masoode|दांत/, 'dental'],
  [/skin|rash|acne|pimple|hair|baal|khujli|त्वचा/, 'skin'],
  [/child|baby|bachcha|bacche|बच्चा/, 'child'],
  [/eye|aankh|ankh|vision|आंख/, 'eye'],
  [/back pain|kamar|joint|ghutn|knee|neck|gardan|कमर/, 'physio'],
  [/period|pregnan|mahwari|गर्भ/, 'women'],
  [/\bbp\b|blood pressure|heart|dil|cholesterol/, 'heart'],
];
export function answer(text) {
  const q = text.toLowerCase();
  const [emergency, ...rest] = intents();
  if (emergency[0].test(q)) return { a: emergency[1], page: '' };
  const problem = problems.find(([re]) => re.test(q));
  if (problem) {
    const s = SPECIALITIES.find(x => x.slug === problem[1]);
    return { a: `For this, see our ${s.doctor} (${s.name}). This is only a guide, not medical advice.`, page: `speciality/${s.slug}` };
  }
  const hit = rest.find(([re]) => re.test(q));
  return hit ? { a: hit[1], page: hit[2] } : { a: `I did not understand. Try words like "booking", "fees", "dawai" or "bukhar", or call ${SITE.phone}.`, page: 'info' };
}
const suggestions = ['Book appointment', 'Medicines', 'Timings', 'Contact', 'Emergency'];
export function Chat() {
  const [open, setOpen] = useState(false);
  const [log, setLog] = useState([]);
  const [text, setText] = useState('');
  const box = useRef(null);
  useEffect(() => { if (box.current) box.current.scrollTop = box.current.scrollHeight; }, [log, open]);
  function ask(q) {
    setLog(l => [...l.slice(-19), { q, ...answer(q) }]);
    setText('');
  }
  return (
    <>
      {open && (
        <div className="chat card" role="dialog" aria-label="Help chat">
          <div className="chat-top"><b>Help · English / Hindi</b><button type="button" className="text" aria-label="Close chat" onClick={() => setOpen(false)}>✕</button></div>
          <div className="chat-log" aria-live="polite" ref={box}>
            <p className="bot">Hello! Pick a question or type one.</p>
            {log.map((m, i) => <div key={i}><p className="me">{m.q}</p><p className="bot">{m.a} {m.page && <a href={`#${m.page}`}>Open →</a>}</p></div>)}
          </div>
          <div className="chips">{suggestions.map(x => <button type="button" className="choice" key={x} onClick={() => ask(x)}>{x}</button>)}</div>
          <form className="actions" onSubmit={e => { e.preventDefault(); if (text.trim()) ask(text.trim()); }}>
            <input aria-label="Your question" placeholder="Type your question" value={text} maxLength={120} onChange={e => setText(e.target.value)} />
            <button className="btn">Send</button>
          </form>
        </div>
      )}
      <button type="button" className="helper" aria-label="Help chat" aria-expanded={open} onClick={() => setOpen(!open)} title="Help"><ChatIcon size={24} /><small>Chat</small></button>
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
