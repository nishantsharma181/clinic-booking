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
import Speciality from './pages/Speciality.jsx';
import DoctorProfile from './pages/DoctorProfile.jsx';
import Checkup from './pages/Checkup.jsx';
import Profile from './pages/Profile.jsx';
import { SearchBox } from './parts.jsx';
import About from './pages/About.jsx';
import Membership from './pages/Membership.jsx';
import Reminder from './pages/Reminder.jsx';
import Blog from './pages/Blog.jsx';
import Display from './pages/Display.jsx';
import Verify from './pages/Verify.jsx';
import { Menu, Sos, Social, Install } from './chrome.jsx';
import { t, LANG, switchLang } from './i18n.js';
import { SPECIALITIES } from './data.js';
import { Home as House, Steth, Calendar, File, Phone, Mail, Pin, Search, User, Chat as ChatIcon } from './icons.jsx';
import { useTime, useReveal } from './extras.jsx';
import { Chat, stockAlerts } from './widgets.jsx';
import { api } from './api.js';
import { SITE, mapEmbed, directions } from './site.js';

const HOME_OF = { patient: 'book', doctor: 'doctor', admin: 'admin', superadmin: 'super' };
const PRIVATE = ['staff', 'verify', 'book', 'my', 'profile', 'doctor', 'admin', 'inventory', 'super', 'login'];
const currentPage = () => window.location.hash.slice(1) || 'home';
const go = page => { window.location.hash = page; };

function savedUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(savedUser);
  const [open, setOpen] = useState(false);
  const [searching, setSearching] = useState(false);
  const [, setSettings] = useState(null);
  const [alerts, setAlerts] = useState(0);
  const role = user?.role;
  const isAdmin = role === 'admin' || role === 'superadmin';
  useTime();
  const [name, arg] = page.split('/'); // jaise speciality/dental ya dr/<id>
  useReveal(page);

  const applySettings = data => { Object.assign(SITE, data); setSettings({ ...data }); };
  useEffect(() => { api('/settings').then(d => { if (d && !Array.isArray(d)) applySettings(d); }).catch(() => {}); }, []);

  // Inventory menu par alert ki ginti
  useEffect(() => {
    if (!isAdmin) return setAlerts(0);
    api('/inventory').then(items => setAlerts(new Set(stockAlerts(items).flatMap(a => a[2].map(m => m._id))).size)).catch(() => {});
  }, [page, isAdmin]);

  useEffect(() => {
    const change = () => { setPage(currentPage()); setOpen(false); setSearching(false); document.activeElement?.blur?.(); window.scrollTo(0, 0); };
    window.addEventListener('hashchange', change);
    return () => window.removeEventListener('hashchange', change);
  }, []);

  function login({ token, user }) {
    localStorage.setItem('token', token);
    localStorage.setItem('user', JSON.stringify(user));
    setUser(user);
    if (name !== 'verify') go(HOME_OF[user.role] || 'home');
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
    about: [null, <About />],
    membership: [null, <Membership user={user} />],
    reminder: [null, <Reminder />],
    blog: [null, <Blog />],
    display: [null, <Display />],
    verify: [['admin', 'superadmin', 'doctor'], <Verify id={arg} />],
    speciality: [null, <Speciality slug={arg} key={arg} />],
    dr: [null, <DoctorProfile id={arg} key={arg} />],
    checkup: [null, <Checkup />],
    profile: [['patient'], <Profile />],
    book: [['patient'], <Book />],
    my: [['patient'], <MyAppointments user={user} />],
    doctor: [['doctor'], <DoctorPanel user={user} />],
    admin: [['admin', 'superadmin'], <Admin />],
    inventory: [['admin', 'superadmin'], <Inventory />],
    super: [['superadmin'], <Super onSettings={applySettings} />],
  };
  const message = (title, to, label) => <section className="wrap medium"><div className="card center"><h2>{title}</h2><a className="btn" href={`#${to}`}>{label}</a></div></section>;
  let view = message('Page not found', 'home', 'Go to Home');
  if (PRIVATE.includes(name) && !user) view = <Auth key={name} onLogin={login} staff={['staff', 'doctor', 'admin', 'inventory', 'super', 'verify'].includes(name)} />;
  else if (name === 'login' || name === 'staff') view = message(`You are logged in as ${user.name}`, HOME_OF[role] || 'home', 'Open my page');
  else if (pages[name]) {
    const [roles, element] = pages[name];
    view = !roles || roles.includes(role) ? element : message('This page is for another login type', HOME_OF[role] || 'home', 'Open my page');
  }

  const link = (id, label) => <a href={`#${id}`} className={page === id ? 'active' : ''}>{label}</a>;
  const bottom = [['home', 'Home', House], ['doctors', 'Doctors', Steth],
    ...(role === 'doctor' ? [['doctor', 'Patients', File]]
      : isAdmin ? [['admin', 'Bookings', Calendar], [role === 'superadmin' ? 'super' : 'inventory', role === 'superadmin' ? 'Super' : 'Stock', File]]
      : [['book', 'Book', Calendar], ['my', 'My bookings', File]])];
  const account = role === 'patient' ? [['my', 'My Appointments'], ['profile', 'Profile and Family']]
    : role === 'doctor' ? [['doctor', 'My Patients']]
    : isAdmin ? [['admin', 'Admin'], ['inventory', 'Inventory'], ...(role === 'superadmin' ? [['super', 'Super Admin']] : [])] : [];

  return (
    <>
      {SITE.notice && <p className="notice">📢 {SITE.notice}</p>}
      <div className="topbar">
        <div className="wrap">
          <a href="tel:112" className="emergency"><i />{t('24x7 Emergency')}: 112</a>
          <a href={`tel:${SITE.phone}`}><Phone size={14} />{SITE.phone}</a>
          <span className="spacer" />
          <Social />
          <span className="hide-sm"><Pin size={14} />{SITE.address}</span>
          <button type="button" className="lang" onClick={switchLang} aria-label="Change language">{LANG === 'hi' ? 'English' : 'हिन्दी'}</button>
        </div>
      </div>
      <header>
        <nav className="wrap">
          <a href="#home" className="logo"><img src="/logo-mark.png" alt="" /> {SITE.name}</a>
          <button type="button" className="icon-btn mobile" aria-label="Search" onClick={() => setSearching(true)}><Search /></button>
          <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
          <div className={open ? 'links open' : 'links'}>
            {link('home', t('Home'))}
            <Menu label={t('Specialities')} cols>
              {SPECIALITIES.map(s => <a href={`#speciality/${s.slug}`} key={s.slug}><s.Icon size={18} /><strong>{s.name}</strong></a>)}
            </Menu>
            {link('doctors', t('Doctors'))}
            {link('checkup', t('Health Checkup'))}
            {link('store', t('Medicines'))}
            <Menu label={t('More')}>
              {[['about', 'About and Certificates'], ['info', 'Contact and Map'], ['membership', 'Medicine Membership'], ['reminder', 'Medicine Reminder'], ['care', 'Patient Care'], ['blog', 'Health Blog'], ['display', 'Token Display']]
                .map(([id, label]) => <a href={`#${id}`} key={id}><strong>{t(label)}</strong></a>)}
              <Install />
            </Menu>
            <button type="button" className="icon-btn desktop" aria-label="Search" title="Search" onClick={() => setSearching(true)}><Search /></button>
            {user ? (
              <Menu right className="account" label={<><User size={18} />{user.name.split(' ')[0]}{alerts > 0 && <span className="count" title="Stock alerts">{alerts}</span>}</>}>
                {account.map(([id, label]) => <a href={`#${id}`} key={id}><strong>{t(label)}{id === 'inventory' && alerts > 0 && <span className="count">{alerts}</span>}</strong></a>)}
                <button type="button" className="text" onClick={logout}>{t('Logout')}</button>
              </Menu>
            ) : <a href="#login">{t('Login')}</a>}
            <a href="#book" className="btn cta-btn">{t('Book Appointment')}</a>
          </div>
        </nav>
      </header>
      <main>{view}</main>
      {searching && <SearchBox onClose={() => setSearching(false)} />}
      <div className="floating">
        <Chat />
        <Sos />
        <a className="whatsapp" href={`https://wa.me/91${SITE.phone}`} target="_blank" rel="noreferrer" aria-label="WhatsApp" title="WhatsApp"><ChatIcon size={24} /><small>WhatsApp</small></a>
      </div>
      <nav className="bottom">
        {bottom.map(([id, label, Icon]) => (
          <a href={`#${id}`} key={id} className={page === id ? 'active' : ''}><Icon size={20} />{t(label)}</a>
        ))}
        <a href={`tel:${SITE.phone}`}><Phone size={20} />{t('Call')}</a>
      </nav>
      <footer>
        <div className="wrap cta"><h3>Need to see a doctor?</h3><a className="btn big cta-btn" href="#book">{t('Book Appointment')}</a></div>
        <div className="wrap foot">
          <div>
            <h3>Contact Us</h3>
            <a href={`tel:${SITE.phone}`}><Phone size={16} />{SITE.phone}</a>
            <a href={`mailto:${SITE.email}`}><Mail size={16} />{SITE.email}</a>
            <a href={directions()} target="_blank" rel="noreferrer"><Pin size={16} />{SITE.address} (Directions)</a>
            <iframe title="Clinic location on Google Map" src={mapEmbed()} loading="lazy" />
          </div>
          <div><h3>Specialities</h3>{SPECIALITIES.map(s => <a href={`#speciality/${s.slug}`} key={s.slug}>{s.name}</a>)}</div>
          <div><h3>Services</h3><a href="#book">Book Appointment</a><a href="#checkup">Health Checkup</a><a href="#store">Medicines</a><a href="#care">Patient Care</a><a href="#membership">Membership</a><a href="#about">About and Certificates</a><a href="#info">Contact and Map</a></div>
          <div><h3>Account</h3><a href="#login">Login / Sign up</a><a href="#my">My Appointments</a><a href="#profile">Profile and Family</a><p>OPD: {SITE.hours}<br />Emergency: 24x7</p><Social /></div>
        </div>
        <p className="reg">{SITE.regNo && <>Reg. No: {SITE.regNo} · </>}{SITE.gstNo && <>GSTIN: {SITE.gstNo}</>}</p>
        <p>© {new Date().getFullYear()} {SITE.name} · <button type="button" className="text" onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}>Back to top</button></p>
      </footer>
    </>
  );
}
