import { useEffect, useState } from 'react';
import Doctors from './pages/Doctors.jsx';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Book from './pages/Book.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import Admin from './pages/Admin.jsx';
import DoctorPanel from './pages/DoctorPanel.jsx';
import Super from './pages/Super.jsx';
import Store from './pages/Store.jsx';
import Info from './pages/Info.jsx';
import Care from './pages/Care.jsx';
import Inventory from './pages/Inventory.jsx';
import { Home as House, Steth, Calendar, File, Pin, Phone, Mail, Chat as ChatIcon } from './icons.jsx';
import { isOpen, useTime, useReveal } from './extras.jsx';
import { Chat, stockAlerts } from './widgets.jsx';
import { api } from './api.js';
import { SITE, mapEmbed, directions } from './site.js';

const services = [
  ['book', 'Book Appointment', 'Choose a service, date and time'],
  ['store', 'Medicines', 'Order online, pay on delivery'],
  ['info', 'Hospital', 'Departments, map and contact'],
  ['care', 'Patient Care', 'Health tips, reports and support'],
];
const HOME_OF = { patient: 'book', doctor: 'doctor', admin: 'admin', superadmin: 'super' };
const PRIVATE = ['book', 'my', 'doctor', 'admin', 'inventory', 'super', 'login'];
const currentPage = () => window.location.hash.slice(1) || 'home';
const go = page => { window.location.hash = page; };

function savedUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(savedUser);
  const [open, setOpen] = useState(false);
  const [, setSettings] = useState(null);
  const [alerts, setAlerts] = useState(0);
  const role = user?.role;
  const isAdmin = role === 'admin' || role === 'superadmin';
  useTime();
  useEffect(() => { document.documentElement.dataset.page = page; }, [page]);
  useReveal(page);

  const applySettings = data => { Object.assign(SITE, data); setSettings({ ...data }); };
  useEffect(() => { api('/settings').then(d => { if (d && !Array.isArray(d)) applySettings(d); }).catch(() => {}); }, []);

  // Inventory menu par alert ki ginti
  useEffect(() => {
    if (!isAdmin) return setAlerts(0);
    api('/inventory').then(items => setAlerts(new Set(stockAlerts(items).flatMap(a => a[2].map(m => m._id))).size)).catch(() => {});
  }, [page, isAdmin]);

  useEffect(() => {
    const change = () => { setPage(currentPage()); setOpen(false); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  function login({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    go(HOME_OF[user.role] || 'home');
  }
  function logout() {
    localStorage.removeItem('token');
    localStorage.removeItem('user');
    setUser(null);
    go('home');
  }

  // har page kis role ke liye hai
  const pages = {
    home: [null, <Home user={user} />],
    store: [null, <Store user={user} />],
    doctors: [null, <Doctors user={user} />],
    info: [null, <Info />],
    care: [null, <Care user={user} />],
    book: [['patient'], <Book />],
    my: [['patient'], <MyAppointments user={user} />],
    doctor: [['doctor'], <DoctorPanel user={user} />],
    admin: [['admin', 'superadmin'], <Admin />],
    inventory: [['admin', 'superadmin'], <Inventory />],
    super: [['superadmin'], <Super onSettings={applySettings} />],
  };
  const message = (title, to, label) => <section className="wrap medium"><div className="card center"><h2>{title}</h2><a className="btn" href={`#${to}`}>{label}</a></div></section>;
  let view = message('Page not found', 'home', 'Go to Home');
  if (PRIVATE.includes(page) && !user) view = <Auth onLogin={login} />;
  else if (page === 'login') view = message(`You are logged in as ${user.name}`, HOME_OF[role] || 'home', 'Open my page');
  else if (pages[page]) {
    const [roles, element] = pages[page];
    view = !roles || roles.includes(role) ? element : message('This page is for another login type', HOME_OF[role] || 'home', 'Open my page');
  }

  const link = (id, label) => <a href={`#${id}`} className={page === id ? 'active' : ''}>{label}</a>;
  const bottom = [['home', 'Home', House], ['doctors', 'Doctors', Steth],
    ...(role === 'doctor' ? [['doctor', 'Patients', File]]
      : isAdmin ? [['admin', 'Bookings', Calendar], [role === 'superadmin' ? 'super' : 'inventory', role === 'superadmin' ? 'Super' : 'Stock', File]]
      : [['book', 'Book', Calendar], ['my', 'My bookings', File]])];

  return (
    <>
      <header>
        {SITE.notice && <p className="notice">📢 {SITE.notice}</p>}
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
            {role === 'patient' && link('my', 'My Appointments')}
            {role === 'doctor' && link('doctor', 'My Patients')}
            {role === 'superadmin' && link('super', 'Super Admin')}
            {isAdmin && link('admin', 'Admin')}
            {isAdmin && link('inventory', <>Inventory {alerts > 0 && <span className="count" title="Stock alerts">{alerts}</span>}</>)}
            {user
              ? <button className="btn outline" onClick={logout}>Logout</button>
              : <a href="#login" className="btn">Login</a>}
          </div>
        </nav>
      </header>
      <main>{view}</main>
      <div className="floating">
        <Chat />
        <a className="sos" href="tel:112" aria-label="Call emergency number 112" title="Emergency 112"><b>112</b></a>
        <a className="whatsapp" href={`https://wa.me/91${SITE.phone}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp"><ChatIcon /></a>
      </div>
      <nav className="bottom">
        {bottom.map(([id, label, Icon]) => (
          <a href={`#${id}`} key={id} className={page === id ? 'active' : ''}><Icon size={20} />{label}</a>
        ))}
      </nav>
      <footer>
        <div className="wrap cta"><h3>Need to see a doctor?</h3><a className="btn big" href="#book">Book Appointment</a></div>
        <div className="wrap foot">
          <div>
            <h3>Contact Us</h3>
            <a href={`tel:${SITE.phone}`}><Phone size={16} />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}><Mail size={16} />{SITE.email}</a>
            <a href={directions()} target="_blank" rel="noreferrer"><Pin size={16} />{SITE.address} (Directions)</a>
            <iframe title="Clinic location on Google Map" src={mapEmbed()} loading="lazy" />
          </div>
          <div><h3>{SITE.name}</h3><p>Doctor appointments and medicines online, from one place.</p><p>Hours: {SITE.hours}</p><p className={isOpen() ? 'open-now' : 'closed-now'}>● {isOpen() ? 'Open now' : 'Closed now'}</p></div>
          <div><h3>Services</h3>{services.map(([id, title]) => <a href={`#${id}`} key={id}>{title}</a>)}</div>
          <div><h3>Account</h3><a href="#login">Login / Sign up</a><a href="#my">My Appointments</a></div>
        </div>
        <p>© {new Date().getFullYear()} {SITE.name} · <button type="button" className="text" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button></p>
      </footer>
    </>
  );
}
