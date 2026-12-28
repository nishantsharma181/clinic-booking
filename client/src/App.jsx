import { useEffect, useState } from 'react';
import Doctors from './pages/Doctors.jsx';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Book from './pages/Book.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import Admin from './pages/Admin.jsx';
import Store from './pages/Store.jsx';
import Info from './pages/Info.jsx';
import Care from './pages/Care.jsx';
import Inventory from './pages/Inventory.jsx';
import { House, Stethoscope, CalendarDays, ClipboardList } from 'lucide-react';
import { isOpen } from './extras.jsx';
import { SITE, DIRECTIONS } from './site.js';

const services = [
  ['book', 'Book Appointment', 'Choose a service, date and time'],
  ['store', 'Medicines', 'Order online, pay on delivery'],
  ['info', 'Hospital', 'Departments, map and contact'],
  ['care', 'Patient Care', 'Health tips, reports and support'],
];
const currentPage = () => window.location.hash.slice(1) || 'home';
const go = page => { window.location.hash = page; };

function savedUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(savedUser);
  const [open, setOpen] = useState(false);

  const [theme, setTheme] = useState(() => localStorage.getItem('theme-v2') || 'dark');
  useEffect(() => {
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('theme-v2', theme);
  }, [theme]);

  useEffect(() => {
    const change = () => { setPage(currentPage()); setOpen(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  function login({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    go(user.role === 'admin' ? 'admin' : 'book');
  }
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    go('home');
  }

  let view = <Home />;
  const known = ['home', 'doctors', 'store', 'info', 'care', 'book', 'my', 'admin', 'inventory', 'login'];
  if (!known.includes(page)) view = <section className="wrap center"><h2>Page not found</h2><a className="btn" href="#home">Go to Home</a></section>;
  if (page === 'store') view = <Store user={user} />;
  else if (page === 'doctors') view = <Doctors user={user} />;
  else if (page === 'info') view = <Info />;
  else if (page === 'care') view = <Care user={user} />;
  else if (['book', 'my', 'admin', 'inventory', 'login'].includes(page)) {
    if (!user) view = <Auth onLogin={login} />;
    else if (page === 'admin' && user.role === 'admin') view = <Admin />;
    else if (page === 'inventory' && user.role === 'admin') view = <Inventory />;
    else if (page === 'my') view = <MyAppointments />;
    else if (page === 'book') view = <Book />;
  }

  const link = (id, label) => <a href={`#${id}`} className={page === id ? 'active' : ''}>{label}</a>;

  return (
    <>
      <header>
        <nav className="wrap">
          <a href="#home" className="logo"><img src="/logo-mark.png" alt="" /> {SITE.name}</a>
          <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
          <div className={open ? 'links open' : 'links'}>
            {link('home', 'Home')}
            {link('doctors', 'Doctors')}
            <div className="drop">
              <button type="button">Services ▾</button>
              <div className="panel">
                {services.map(([id, title, text]) => (
                  <a href={`#${id}`} key={id}><strong>{title}</strong><small>{text}</small></a>
                ))}
              </div>
            </div>
            {user && link('my', 'My Appointments')}
            {user?.role === 'admin' && link('admin', 'Admin')}
            {user?.role === 'admin' && link('inventory', 'Inventory')}
            <button type="button" className="text" aria-label="Switch theme" onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}>{theme === 'dark' ? '☀' : '☾'}</button>
            {user
              ? <button className="btn outline" onClick={logout}>Logout</button>
              : <a href="#login" className="btn">Login</a>}
          </div>
        </nav>
      </header>
      <main>{view}</main>
      <div className="floating">
        <a className="sos" href="tel:112" aria-label="Call emergency number 112">🚑 <span>Emergency 112</span></a>
        <a className="whatsapp" href={`https://wa.me/91${SITE.phone}`} target="_blank" rel="noreferrer" aria-label="WhatsApp">💬 <span>WhatsApp</span></a>
      </div>
      <nav className="bottom">
        {[['home', 'Home', House], ['doctors', 'Doctors', Stethoscope], ['book', 'Book', CalendarDays], ['my', 'My bookings', ClipboardList]].map(([id, label, Icon]) => (
          <a href={`#${id}`} key={id} className={page === id ? 'active' : ''}><Icon size={20} />{label}</a>
        ))}
      </nav>
      <footer>
        <div className="wrap cta"><h3>Need to see a doctor?</h3><a className="btn big" href="#book">Book Appointment</a></div>
        <div className="wrap foot">
          <div><h3>{SITE.name}</h3><p>Doctor appointments and medicines online, from one place.</p><p>Hours: {SITE.hours}</p><p className={isOpen() ? 'open-now' : 'closed-now'}>● {isOpen() ? 'Open now' : 'Closed now'}</p></div>
          <div><h3>Services</h3>{services.map(([id, title]) => <a href={`#${id}`} key={id}>{title}</a>)}</div>
          <div><h3>Account</h3><a href="#login">Login / Sign up</a><a href="#my">My Appointments</a></div>
          <div><h3>Contact</h3><a href={`tel:${SITE.phone}`}>{SITE.phone}</a><a href={`mailto:${SITE.email}`}>{SITE.email}</a><a href={DIRECTIONS} target="_blank" rel="noreferrer">{SITE.address}</a></div>
        </div>
        <p>© {new Date().getFullYear()} {SITE.name} · <button type="button" className="text" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button></p>
      </footer>
    </>
  );
}
