import { useEffect, useRef, useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';

export default function Navbar() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [menu, setMenu] = useState(false);
  const [drop, setDrop] = useState(false);
  const ref = useRef(null);

  useEffect(() => {
    const handler = (e) => {
      if (ref.current && !ref.current.contains(e.target)) setDrop(false);
    };
    document.addEventListener('mousedown', handler);
    return () => document.removeEventListener('mousedown', handler);
  }, []);

  const close = () => { setMenu(false); setDrop(false); };
  const handleLogout = () => { close(); logout(); navigate('/'); };

  return (
    <nav className="navbar">
      <div className="nav-inner">
        <Link to="/" className="logo" onClick={close}>
          <span className="logo-mark">R</span> RentLoop
        </Link>

        <div className={`nav-menu ${menu ? 'open' : ''}`}>
          <div className="nav-links" onClick={close}>
            <NavLink to="/" end>Home</NavLink>
            <NavLink to="/browse">Browse</NavLink>
            {user?.role === 'owner' && <NavLink to="/add-listing">Add listing</NavLink>}
            {user?.role === 'owner' && <NavLink to="/dashboard">Dashboard</NavLink>}
            {user?.role === 'renter' && <NavLink to="/my-bookings">My bookings</NavLink>}
          </div>

          <div className="nav-right">
            {user ? (
              <div className="user-menu" ref={ref}>
                <button className="user-btn" onClick={() => setDrop(!drop)}>
                  <span className="avatar">{user.name[0]?.toUpperCase()}</span>
                  <span className="user-name">{user.name.split(' ')[0]}</span>
                  <span className="caret">▾</span>
                </button>
                {drop && (
                  <div className="dropdown">
                    <div className="dropdown-head">
                      <strong>{user.name}</strong>
                      <span className="muted small">{user.email}</span>
                      <span className={`badge role-${user.role}`}>{user.role}</span>
                    </div>
                    <Link to="/profile" onClick={close}>My profile</Link>
                    {user.role === 'owner' && <Link to="/dashboard" onClick={close}>Dashboard</Link>}
                    {user.role === 'renter' && <Link to="/my-bookings" onClick={close}>My bookings</Link>}
                    <button onClick={handleLogout}>Logout</button>
                  </div>
                )}
              </div>
            ) : (
              <>
                <Link to="/login" className="btn btn-ghost" onClick={close}>Login</Link>
                <Link to="/register" className="btn" onClick={close}>Sign up</Link>
              </>
            )}
          </div>
        </div>

        <button className="burger" aria-label="Menu" onClick={() => setMenu(!menu)}>
          {menu ? '✕' : '☰'}
        </button>
      </div>
    </nav>
  );
}
