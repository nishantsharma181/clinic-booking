import { useEffect, useState } from 'react';
import { api } from './api.js';

export const Avatar = ({ i = 0 }) => (
  <svg className="avatar" viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill={['#007ba7', '#1d4ed8', '#0f766e'][i % 3]} />
    <path d="M18 100c2-26 15-36 32-36s30 10 32 36z" fill="#fff" />
    <circle cx="50" cy="40" r="19" fill="#d9a27c" />
    <path d="M30 40c-2-30 42-30 40 0-6-12-28-8-40 0z" fill="#1f2937" />
    <path d="M38 67v14a9 9 0 0 0 18 0v-4M62 67v10" stroke="#334155" strokeWidth="3" fill="none" />
  </svg>
);
const istHour = () => new Date(Date.now() + 5.5 * 3600000).getUTCHours();
export const isOpen = () => istHour() >= 10 && istHour() < 18;

// ---------- Din / shaam / raat (device ke time se) ----------
const timeNow = () => {
  const test = new URLSearchParams(window.location.search).get('sky'); // demo: ?sky=night
  if (['day', 'evening', 'night'].includes(test)) return test;
  const h = new Date().getHours();
  return h >= 6 && h < 17 ? 'day' : h >= 17 && h < 19 ? 'evening' : 'night';
};
export function useTime() {
  const [time, setTime] = useState(timeNow);
  useEffect(() => { const t = setInterval(() => setTime(timeNow()), 60000); return () => clearInterval(t); }, []);
  useEffect(() => {
    document.documentElement.dataset.time = time;
    document.documentElement.dataset.theme = time === 'day' ? 'light' : 'dark';
  }, [time]);
  return time;
}
export const greeting = () => {
  const h = new Date().getHours();
  return h >= 5 && h < 12 ? 'Good Morning' : h >= 12 && h < 17 ? 'Good Afternoon' : 'Good Evening';
};

// ---------- Animations ----------
const calm = () => window.matchMedia('(prefers-reduced-motion: reduce)').matches;

export function Typer({ words }) {
  const [n, setN] = useState(0);
  const [len, setLen] = useState(words[0].length);
  const [erase, setErase] = useState(true);
  useEffect(() => {
    if (calm()) return undefined;
    const word = words[n];
    const full = erase && len === word.length;
    const t = setTimeout(() => {
      if (!erase && len === word.length) setErase(true);
      else if (erase && len === 0) { setErase(false); setN((n + 1) % words.length); }
      else setLen(len + (erase ? -1 : 1));
    }, full ? 2200 : erase ? 40 : len === word.length ? 0 : 80);
    return () => clearTimeout(t);
  }, [n, len, erase]);
  return <em className="typer" aria-label={words.join(', ')}>{words[n].slice(0, len) || '\u00a0'}</em>;
}

export const Words = ({ text }) => (
  <h2 className="words">{text.split(' ').map((w, i) => <span key={i} style={{ transitionDelay: `${i * 110}ms` }}>{w} </span>)}</h2>
);

export function Counter({ to }) {
  const [n, setN] = useState(0);
  useEffect(() => {
    let i = 0;
    const t = setInterval(() => { i += 1; setN(Math.round(to * i / 20)); if (i >= 20) clearInterval(t); }, 45);
    return () => clearInterval(t);
  }, [to]);
  return <strong>{n}</strong>;
}

// Scroll karne par content aata hai. JS na chale to sab pehle jaisa dikhta hai.
export function useReveal(page) {
  useEffect(() => {
    if (calm() || !window.IntersectionObserver) return undefined;
    const seen = new WeakSet();
    const io = new IntersectionObserver(list => list.forEach(e => {
      if (e.isIntersecting) { e.target.classList.add('in'); io.unobserve(e.target); }
    }), { threshold: 0.08 });
    const scan = () => document.querySelectorAll('main .card, main .words, footer .foot > div').forEach(el => {
      if (seen.has(el)) return;
      seen.add(el);
      // React className badal de to bhi 'in' na hate, isliye data attribute bhi
      el.dataset.reveal = '';
      io.observe(el);
    });
    scan();
    const mo = new MutationObserver(scan);
    mo.observe(document.body, { childList: true, subtree: true });
    return () => { io.disconnect(); mo.disconnect(); };
  }, [page]);
}

export const Toast = ({ text }) => text ? <div className="toast" role="status" key={text}>{text}</div> : null;
export const Skeleton = () => [1, 2, 3].map(n => <div className="card skeleton" key={n} aria-label="Loading" />);
export const Stars = ({ n }) => <span className="starline" aria-label={`${n} out of 5 stars`}>{'★'.repeat(Math.round(n))}{'☆'.repeat(5 - Math.round(n))}</span>;

// Asli reviews aane tak "Sample" likha hua placeholder dikhta hai
const samples = [
  { comment: 'Sample review 1: patient ka asli feedback yahan aayega.' },
  { comment: 'Sample review 2: doctor visit ke baare me feedback.' },
  { comment: 'Sample review 3: clinic ke baare me feedback.' },
];
export function Reviews() {
  const [real, setReal] = useState([]);
  const [i, setI] = useState(0);
  useEffect(() => { api('/reviews').then(setReal).catch(() => {}); }, []);
  const list = real.length ? real : samples;
  const at = i % list.length;
  useEffect(() => {
    const t = setTimeout(() => setI(at + 1), 5000);
    return () => clearTimeout(t);
  }, [at]);
  const r = list[at];
  return (
    <section className="wrap medium">
      <Words text="Patient Reviews" />
      <div className="card center slide" key={at}>
        {r.stars ? <><Stars n={r.stars} /><p>“{r.comment}”</p><small>Verified patient of {r.doctor}</small></> : <><span className="tag">Sample</span><p>{r.comment}</p></>}
      </div>
      <div className="dots">
        {list.map((x, n) => <button type="button" key={n} aria-label={`Review ${n + 1}`} className={n === at ? 'on' : ''} onClick={() => setI(n)} />)}
      </div>
    </section>
  );
}
