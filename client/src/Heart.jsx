import { useEffect, useRef } from 'react';

// Dots se bana 3D dil: dhadakta hai, ghoomta hai, mouse se hatta hai, scroll par bikharta hai
const PERIOD = 1.35;
const bump = (p, c, w) => Math.exp(-(((p - c) / w) ** 2));
const inside = (x, y, z) => (x * x + 2.25 * z * z + y * y - 1) ** 3 - x * x * y ** 3 - 0.1125 * z * z * y ** 3;
const mix = (a, b, t) => a.map((v, i) => Math.round(v + (b[i] - v) * t));

function makePoints(count) {
  return Array.from({ length: count }, (_, i) => {
    const u = Math.random() * 2 - 1;
    const a = Math.random() * Math.PI * 2;
    const s = Math.sqrt(1 - u * u);
    const d = [s * Math.cos(a), u, s * Math.sin(a)];
    let lo = 0;
    let hi = 2;
    for (let k = 0; k < 20; k += 1) {
      const m = (lo + hi) / 2;
      if (inside(d[0] * m, d[1] * m, d[2] * m) < 0) lo = m; else hi = m;
    }
    const j = i % 7 === 0 ? 0.8 + Math.random() * 0.16 : 1;
    const [x, y, z] = d.map(v => v * lo * j);
    const t = Math.min(1, Math.max(0, (x * 0.75 - y * 0.65 + 1.05) / 2.1));
    const c = t < 0.5 ? mix([94, 234, 212], [56, 198, 240], t * 2) : mix([56, 198, 240], [255, 46, 116], (t - 0.5) * 2);
    return { x, y, z, c: `rgb(${c})`, sx: (Math.random() - 0.5) * 5, sy: (Math.random() - 0.5) * 5, ox: 0, oy: 0, s: 0.7 + Math.random() * 1.1 };
  });
}

function fit(canvas) {
  const r = canvas.getBoundingClientRect();
  const d = Math.min(window.devicePixelRatio || 1, 2);
  if (canvas.width !== Math.round(r.width * d) || canvas.height !== Math.round(r.height * d)) {
    canvas.width = Math.round(r.width * d);
    canvas.height = Math.round(r.height * d);
  }
  const g = canvas.getContext('2d');
  g.setTransform(d, 0, 0, d, 0, 0);
  g.clearRect(0, 0, r.width, r.height);
  return [g, r.width, r.height];
}

export default function Heart({ children }) {
  const heart = useRef(null);
  const ecg = useRef(null);

  useEffect(() => {
    const H = heart.current;
    const E = ecg.current;
    const calm = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const points = makePoints(window.innerWidth < 700 ? 2200 : 4000);
    const start = performance.now();
    let frame = 0;
    let visible = true;
    let mx = -999;
    let my = -999;

    function draw(now) {
      const t = (now - start) / 1000;
      const p = (t % PERIOD) / PERIOD;
      const beat = calm ? 0 : bump(p, 0.12, 0.05) * 0.11 + bump(p, 0.32, 0.06) * 0.07;
      let [g, w, h] = fit(H);
      const R = Math.min(w, h) * 0.31 * (1 + beat);
      const rot = calm ? 0.2 : Math.sin(t * 0.45) * 0.42;
      const cs = Math.cos(rot);
      const sn = Math.sin(rot);
      const gather = calm ? 1 : 1 - (1 - Math.min(1, t / 1.8)) ** 3;
      const scatter = calm ? 0 : Math.min(1, window.scrollY / 600);
      const spread = 1 - gather + scatter * 0.45;
      g.globalCompositeOperation = 'lighter';
      const halo = g.createRadialGradient(w / 2, h / 2, 0, w / 2, h / 2, R * 1.5);
      halo.addColorStop(0, `rgba(56,198,240,${0.16 + beat * 1.4})`);
      halo.addColorStop(1, 'rgba(56,198,240,0)');
      g.fillStyle = halo;
      g.fillRect(0, 0, w, h);
      if (!calm && gather > 0.99) {
        g.strokeStyle = `rgba(94,234,212,${(1 - p) * 0.28})`;
        g.lineWidth = 1.5;
        g.beginPath();
        g.arc(w / 2, h / 2, R * (0.9 + p * 0.55), 0, Math.PI * 2);
        g.stroke();
      }
      for (const q of points) {
        const x = q.x * cs + q.z * sn;
        const z = -q.x * sn + q.z * cs;
        const k = 3.2 / (3.2 - z);
        const X = w / 2 + (x + q.sx * spread) * R * k;
        const Y = h / 2 + R * 0.06 + (-q.y + q.sy * spread) * R * k;
        const dx = X - mx;
        const dy = Y - my;
        const dist = Math.hypot(dx, dy);
        if (dist < 70 && dist > 0) {
          q.ox += (dx / dist) * (70 - dist) * 0.16;
          q.oy += (dy / dist) * (70 - dist) * 0.16;
        }
        q.ox *= 0.88;
        q.oy *= 0.88;
        g.globalAlpha = Math.max(0.18, Math.min(1, 0.6 + z * 0.55 + (Math.abs(x) / 1.14) ** 4 * 0.5)) * (1 - scatter * 0.5);
        g.fillStyle = q.c;
        g.beginPath();
        g.arc(X + q.ox, Y + q.oy, q.s * k * 1.12, 0, Math.PI * 2);
        g.fill();
      }
      g.globalAlpha = 1;

      [g, w, h] = fit(E);
      const wave = u => {
        const c = ((u % 1) + 1) % 1;
        return -bump(c, 0.08, 0.02) * 8 + bump(c, 0.12, 0.012) * 40 - bump(c, 0.16, 0.015) * 18 + bump(c, 0.32, 0.04) * 11;
      };
      const line = g.createLinearGradient(0, 0, w, 0);
      line.addColorStop(0, 'rgba(94,234,212,0)');
      line.addColorStop(0.5, 'rgba(94,234,212,.5)');
      line.addColorStop(1, 'rgba(255,46,116,.9)');
      g.strokeStyle = line;
      g.lineWidth = 2;
      g.lineJoin = 'round';
      g.beginPath();
      for (let x = 0; x <= w; x += 3) {
        const y = h * 0.65 - wave((calm ? 0 : t / PERIOD) - (w - x) / 320);
        if (x) g.lineTo(x, y); else g.moveTo(x, y);
      }
      g.stroke();
      frame = !calm && visible ? requestAnimationFrame(draw) : 0;
    }

    const restart = () => { cancelAnimationFrame(frame); frame = requestAnimationFrame(draw); };
    // screen se bahar ho to animation rok do (battery bachti hai)
    const io = new IntersectionObserver(([e]) => { visible = e.isIntersecting; if (visible) restart(); });
    const move = e => { const r = H.getBoundingClientRect(); mx = e.clientX - r.left; my = e.clientY - r.top; };
    const leave = () => { mx = -999; my = -999; };
    io.observe(H);
    H.addEventListener('pointermove', move);
    H.addEventListener('pointerleave', leave);
    window.addEventListener('resize', restart);
    restart();
    return () => {
      cancelAnimationFrame(frame);
      io.disconnect();
      H.removeEventListener('pointermove', move);
      H.removeEventListener('pointerleave', leave);
      window.removeEventListener('resize', restart);
    };
  }, []);

  return (
    <>
      <div className="stage">
        <canvas ref={heart} className="heart" role="img" aria-label="Beating heart made of dots" />
        {children}
      </div>
      <canvas ref={ecg} className="ecg-line" aria-hidden="true" />
    </>
  );
}
