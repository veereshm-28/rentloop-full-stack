import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import PasswordInput from '../components/PasswordInput';
import StrengthBar from '../components/StrengthBar';

export default function Register() {
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [role, setRole] = useState('renter');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const { register } = useAuth();
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    if (password !== confirm) {
      setError('Passwords do not match');
      return;
    }
    setBusy(true);
    try {
      await register(name, email, password, role);
      navigate(role === 'owner' ? '/dashboard' : '/browse');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth">
      <div className="auth-side">
        <h2>Join RentLoop 🚀</h2>
        <p>Rent what you need, or earn from what you already own.</p>
        <ul>
          <li>✔ Free to join</li>
          <li>✔ Secure, encrypted passwords</li>
          <li>✔ Owners confirm every booking</li>
        </ul>
      </div>
      <div className="auth-main">
        <form className="auth-card" onSubmit={handleSubmit}>
          <h1>Create account</h1>
          <p className="muted lead">It takes less than a minute.</p>
          {error && <p className="alert error">{error}</p>}

          <div className="role-pick">
            <button type="button" className={role === 'renter' ? 'active' : ''} onClick={() => setRole('renter')}>
              <span>🛍️</span><strong>I want to rent</strong><small>Find and book items</small>
            </button>
            <button type="button" className={role === 'owner' ? 'active' : ''} onClick={() => setRole('owner')}>
              <span>💰</span><strong>I want to earn</strong><small>List my items</small>
            </button>
          </div>

          <div className="field"><label>Full name</label>
            <input placeholder="Your name" value={name} onChange={(e) => setName(e.target.value)} autoComplete="name" required /></div>
          <div className="field"><label>Email</label>
            <input type="email" placeholder="you@example.com" value={email} onChange={(e) => setEmail(e.target.value)} autoComplete="email" required /></div>
          <div className="field"><label>Password</label>
            <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)}
              placeholder="At least 6 characters" autoComplete="new-password" minLength={6} />
            <StrengthBar password={password} /></div>
          <div className="field"><label>Confirm password</label>
            <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)}
              placeholder="Type it again" autoComplete="new-password" minLength={6} /></div>

          <button className="btn btn-lg btn-block" disabled={busy}>{busy ? 'Please wait...' : 'Create account'}</button>
          <p className="muted center">Already have an account? <Link to="/login" className="link">Login</Link></p>
        </form>
      </div>
    </div>
  );
}
