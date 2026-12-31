// Header ke menu, SOS button, social icons aur "app install"
import { useEffect, useRef, useState } from 'react';
import { SITE } from './site.js';
import { Facebook, Instagram, Youtube, Chat, Phone } from './icons.jsx';

// Click se khulta hai (mouse, touch aur keyboard teeno par)
export function Menu({ label, children, cols, right, className = '' }) {
  const [open, setOpen] = useState(false);
  const ref = useRef(null);
  useEffect(() => {
    if (!open) return undefined;
    const outside = e => { if (!ref.current?.contains(e.target)) setOpen(false); };
    const esc = e => e.key === 'Escape' && setOpen(false);
    const close = () => setOpen(false);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('keydown', esc);
    window.addEventListener('hashchange', close);
    return () => { document.removeEventListener('pointerdown', outside); document.removeEventListener('keydown', esc); window.removeEventListener('hashchange', close); };
  }, [open]);
  return (
    <div className={`drop${right ? ' right' : ''}${open ? ' open' : ''}`} ref={ref}>
      <button type="button" className={className} aria-expanded={open} onClick={() => setOpen(!open)}>{label} ▾</button>
      <div className={cols ? 'panel cols' : 'panel'} onClick={e => e.target.closest('a') && setOpen(false)}>{children}</div>
    </div>
  );
}

export function Social() {
  const list = [['facebook', Facebook, 'Facebook'], ['instagram', Instagram, 'Instagram'], ['youtube', Youtube, 'YouTube']];
  return (
    <span className="social">
      {list.map(([key, Icon, name]) => (SITE[key]
        ? <a key={key} href={SITE[key]} target="_blank" rel="noreferrer" aria-label={name} title={name}><Icon size={17} /></a>
        : <span key={key} title={`${name} link jald aayega`} className="off"><Icon size={17} /></span>))}
    </span>
  );
}

export function Sos() {
  const [open, setOpen] = useState(false);
  const [state, setState] = useState('');
  function send() {
    const go = text => window.open(`https://wa.me/91${SITE.phone}?text=${encodeURIComponent(text)}`, '_blank', 'noopener');
    if (!navigator.geolocation) return setState('Location is not supported. Please call 112.');
    setState('Finding your location...');
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const link = `https://www.google.com/maps?q=${coords.latitude},${coords.longitude}`;
        setState(link);
        go(`EMERGENCY. I need help. My location: ${link}`);
      },
      () => setState('Could not get location. Please call 112.'),
      { enableHighAccuracy: true, timeout: 10000 },
    );
  }
  return (
    <>
      <button type="button" className="sos" aria-label="Emergency help" onClick={() => { setOpen(true); setState(''); }}><b>SOS</b></button>
      {open && (
        <div className="popup" role="dialog" aria-label="Emergency help">
          <div className="card center stack">
            <h3>Emergency help</h3>
            <p>For a serious emergency, call first. Do not wait for a message reply.</p>
            <a className="btn big danger-solid" href="tel:112"><Phone size={18} />Call 112</a>
            <a className="btn big danger-solid" href="tel:108"><Phone size={18} />Call ambulance 108</a>
            <button type="button" className="btn outline" onClick={send}><Chat size={18} />Send my location on WhatsApp</button>
            {state.startsWith('https')
              ? <a href={`https://wa.me/91${SITE.phone}?text=${encodeURIComponent(`EMERGENCY. My location: ${state}`)}`} target="_blank" rel="noreferrer">WhatsApp did not open? Tap here</a>
              : state && <p role="status">{state}</p>}
            <a href={`tel:${SITE.phone}`}>Call clinic {SITE.phone}</a>
            <button type="button" className="text" onClick={() => setOpen(false)}>Close</button>
          </div>
        </div>
      )}
    </>
  );
}

// Browser jab install allow kare tabhi button dikhta hai
let offer = null;
window.addEventListener('beforeinstallprompt', e => { e.preventDefault(); offer = e; window.dispatchEvent(new Event('installable')); });
export function Install() {
  const [ready, setReady] = useState(Boolean(offer));
  useEffect(() => {
    const on = () => setReady(true);
    window.addEventListener('installable', on);
    return () => window.removeEventListener('installable', on);
  }, []);
  if (!ready) return <p className="panel-note">Phone me app: browser menu me "Add to Home screen" dabayein.</p>;
  return <button type="button" className="text" onClick={() => { offer.prompt(); offer = null; setReady(false); }}>Install as app</button>;
}
