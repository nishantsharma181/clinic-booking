import { useEffect, useState } from 'react';
export const Avatar = ({ i = 0 }) => (
  <svg className="avatar" viewBox="0 0 100 100" aria-hidden="true">
    <rect width="100" height="100" fill={['#0e7490', '#1d4ed8', '#0f766e'][i % 3]} />
    <path d="M18 100c2-26 15-36 32-36s30 10 32 36z" fill="#fff" />
    <circle cx="50" cy="40" r="19" fill="#d9a27c" />
    <path d="M30 40c-2-30 42-30 40 0-6-12-28-8-40 0z" fill="#1f2937" />
    <path d="M38 67v14a9 9 0 0 0 18 0v-4M62 67v10" stroke="#334155" strokeWidth="3" fill="none" />
  </svg>
);
export const isOpen = () => { const h = new Date(Date.now() + 5.5 * 3600000).getUTCHours(); return h >= 10 && h < 18; };

export const Scene = () => (
  <svg className="scene" viewBox="0 0 360 260" aria-hidden="true">
    <circle cx="180" cy="130" r="125" fill="#38bdf8" opacity=".15" />
    <g fill="#fff"><path d="M60 250c0-60 25-90 60-90s60 30 60 90z" /><path d="M200 250c0-50 20-75 50-75s50 25 50 75z" fill="#38bdf8" /></g>
    <circle cx="120" cy="122" r="32" fill="#d9a27c" /><circle cx="250" cy="142" r="27" fill="#c68863" />
    <path d="M88 118c0-45 66-45 64 0-14-22-46-10-64 0zM222 140c-4-42 60-42 56 0-12-18-40-18-56 0z" fill="#111827" />
    <path d="M100 165v35a20 20 0 0 0 40 0v-35" fill="none" stroke="#334155" strokeWidth="5" />
    <path d="M300 40h16v18h18v16h-18v18h-16V74h-18V58h18z" fill="#22c55e" />
  </svg>
);

export const Toast = ({ text }) => text ? <div className="toast" role="status" key={text}>{text}</div> : null;

export const Skeleton = () => [1, 2, 3].map(n => <div className="card skeleton" key={n} aria-label="Loading" />);

// Company se asli reviews milne par yahan daalo
const reviews = [
  'Sample review 1: patient ka asli feedback yahan aayega.',
  'Sample review 2: doctor visit ke baare me feedback.',
  'Sample review 3: medicine delivery ke baare me feedback.',
];
export function Reviews() {
  const [i, setI] = useState(0);
  useEffect(() => {
    const t = setTimeout(() => setI((i + 1) % reviews.length), 5000);
    return () => clearTimeout(t);
  }, [i]);
  return (
    <section className="wrap medium">
      <h2>Patient Reviews</h2>
      <div className="card center slide" key={i}><span className="tag">Sample</span><p>{reviews[i]}</p></div>
      <div className="dots">
        {reviews.map((r, n) => <button type="button" key={r} aria-label={`Review ${n + 1}`} className={n === i ? 'on' : ''} onClick={() => setI(n)} />)}
      </div>
    </section>
  );
}
