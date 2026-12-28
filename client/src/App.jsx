import { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Book from './pages/Book.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import Admin from './pages/Admin.jsx';
import Store from './pages/Store.jsx';
import Info from './pages/Info.jsx';
import Care from './pages/Care.jsx';
import Inventory from './pages/Inventory.jsx';
import { SITE, DIRECTIONS } from './site.js';

const currentPage = () => window.location.hash.slice(1) || 'home';
const go = page => { window.location.hash = page; };

function savedUser() {
  try { return JSON.parse(localStorage.getItem('user')); } catch { return null; }
}

export default function App() {
  const [page, setPage] = useState(currentPage);
  const [user, setUser] = useState(savedUser);
  const [open, setOpen] = useState(false);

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
    localStorage.clear();
    setUser(null);
    go('home');
  }

  let view = <Home />;
  if (page === 'store') view = <Store user={user} />;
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
          <a href="#home" className="logo"><span>✚</span> {SITE.name}</a>
          <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
          <div className={open ? 'links open' : 'links'}>
            {link('home', 'Home')}
            {link('book', 'Book')}
            {link('store', 'Medicines')}
            {link('info', 'Hospital')}
            {link('care', 'Care')}
            {user && link('my', 'My Appointments')}
            {user?.role === 'admin' && link('admin', 'Admin')}
            {user?.role === 'admin' && link('inventory', 'Inventory')}
            {user
              ? <button className="btn outline" onClick={logout}>Logout</button>
              : <a href="#login" className="btn">Login</a>}
          </div>
        </nav>
      </header>
      <main>{view}</main>
      <footer>
        <div className="wrap foot">
          <div><h3>{SITE.name}</h3><p>Healthcare made simple.</p></div>
          <div><h3>Quick Links</h3><a href="#book">Book Appointment</a><a href="#store">Order Medicines</a><a href="#care">Patient Care</a></div>
          <div><h3>Contact</h3><a href={`tel:${SITE.phone}`}>{SITE.phone}</a><a href={`mailto:${SITE.email}`}>{SITE.email}</a><a href={DIRECTIONS} target="_blank" rel="noreferrer">{SITE.address}</a></div>
        </div>
        <p>© {new Date().getFullYear()} {SITE.name}</p>
      </footer>
    </>
  );
}
