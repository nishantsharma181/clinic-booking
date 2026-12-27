import { useEffect, useState } from 'react';
import Home from './pages/Home.jsx';
import Auth from './pages/Auth.jsx';
import Book from './pages/Book.jsx';
import MyAppointments from './pages/MyAppointments.jsx';
import Admin from './pages/Admin.jsx';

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
  if (['book', 'my', 'admin', 'login'].includes(page)) {
    if (!user) view = <Auth onLogin={login} />;
    else if (page === 'admin' && user.role === 'admin') view = <Admin />;
    else if (page === 'my') view = <MyAppointments />;
    else if (page === 'book') view = <Book />;
  }

  const link = (id, label) => <a href={`#${id}`} className={page === id ? 'active' : ''}>{label}</a>;

  return (
    <>
      <header>
        <nav className="wrap">
          <a href="#home" className="logo"><span>✚</span> CarePoint</a>
          <button className="menu" aria-label="Toggle menu" aria-expanded={open} onClick={() => setOpen(!open)}>☰</button>
          <div className={open ? 'links open' : 'links'}>
            {link('home', 'Home')}
            {link('book', 'Book')}
            {user && link('my', 'My Appointments')}
            {user?.role === 'admin' && link('admin', 'Admin')}
            {user
              ? <button className="btn outline" onClick={logout}>Logout</button>
              : <a href="#login" className="btn">Login</a>}
          </div>
        </nav>
      </header>
      <main>{view}</main>
      <footer>© {new Date().getFullYear()} CarePoint Clinic · 10 AM – 6 PM</footer>
    </>
  );
}
