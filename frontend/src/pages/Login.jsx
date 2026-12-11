import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';

export default function Login() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = location.state?.from || '/';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      await login(email, password);
      navigate(from, { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  const fill = (em) => { setEmail(em); setPassword('password123'); };

  return (
    <div className="auth">
      <div className="auth-side">
        <h2>Welcome back 👋</h2>
        <p>Login to manage your bookings, list items and keep earning.</p>
        <ul>
          <li>✔ Book items in seconds</li>
          <li>✔ Track every request</li>
          <li>✔ Earn from what you own</li>
        </ul>
      </div>
      <div className="auth-main">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Login</h1>
          <p className="muted lead">Enter your details to continue.</p>
          {location.state?.from && <p className="alert info">Please login to continue.</p>}
          {error && <p className="alert error">{error}</p>}
          <div className="field">
            <label>Email</label>
            <input type="email" placeholder="you@example.com" value={email} autoComplete="email"
              onChange={(e) => setEmail(e.target.value)} required />
          </div>
          <div className="field">
            <label>Password</label>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="Your password" autoComplete="current-password" />
          </div>
          <button className="btn btn-lg btn-block" disabled={busy}>{busy ? 'Please wait...' : 'Login'}</button>
          <p className="muted center">New here? <Link to="/register" className="link">Create an account</Link></p>

          {import.meta.env.DEV && (
            <div className="demo-box">
              <p className="small muted">Demo accounts (testing only)</p>
              <div className="demo-btns">
                <button type="button" onClick={() => fill('owner@rentloop.com')}>Owner</button>
                <button type="button" onClick={() => fill('renter@rentloop.com')}>Renter</button>
              </div>
            </div>
          )}
        </form>
      </div>
    </div>
  );
}
