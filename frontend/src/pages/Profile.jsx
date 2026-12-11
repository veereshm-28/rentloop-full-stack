import { useState } from 'react';
import { useAuth } from '../context/AuthContext';
import { updateProfile, changePassword } from '../api/api';
import PasswordInput from '../components/PasswordInput';
import StrengthBar from '../components/StrengthBar';
import { fmtDate } from '../utils';

export default function Profile() {
  const { user, updateUser } = useAuth();
  const [name, setName] = useState(user.name);
  const [phone, setPhone] = useState(user.phone || '');
  const [pMsg, setPMsg] = useState({ type: '', text: '' });
  const [pBusy, setPBusy] = useState(false);

  const [current, setCurrent] = useState('');
  const [next, setNext] = useState('');
  const [confirm, setConfirm] = useState('');
  const [wMsg, setWMsg] = useState({ type: '', text: '' });
  const [wBusy, setWBusy] = useState(false);

  const saveProfile = async (e) => {
    e.preventDefault();
    setPMsg({ type: '', text: '' });
    setPBusy(true);
    try {
      const u = await updateProfile(name, phone);
      updateUser(u);
      setPMsg({ type: 'success', text: 'Profile updated.' });
    } catch (err) {
      setPMsg({ type: 'error', text: err.message });
    } finally {
      setPBusy(false);
    }
  };

  const savePassword = async (e) => {
    e.preventDefault();
    setWMsg({ type: '', text: '' });
    if (next !== confirm) return setWMsg({ type: 'error', text: 'New passwords do not match' });
    setWBusy(true);
    try {
      await changePassword(current, next);
      setCurrent(''); setNext(''); setConfirm('');
      setWMsg({ type: 'success', text: 'Password changed successfully.' });
    } catch (err) {
      setWMsg({ type: 'error', text: err.message });
    } finally {
      setWBusy(false);
    }
  };

  return (
    <div className="page narrow">
      <div className="profile-head">
        <span className="avatar xl">{user.name[0]?.toUpperCase()}</span>
        <div>
          <h1>{user.name}</h1>
          <p className="muted">{user.email}</p>
          <span className={`badge role-${user.role}`}>{user.role}</span>
          {user.createdAt && <span className="muted small"> · Member since {fmtDate(user.createdAt)}</span>}
        </div>
      </div>

      <form className="panel" onSubmit={saveProfile}>
        <h2>Account details</h2>
        {pMsg.text && <p className={`alert ${pMsg.type}`}>{pMsg.text}</p>}
        <div className="field"><label>Full name</label>
          <input value={name} onChange={(e) => setName(e.target.value)} required /></div>
        <div className="field"><label>Email</label>
          <input value={user.email} disabled /><small className="muted">Email cannot be changed.</small></div>
        <div className="field"><label>Phone</label>
          <input placeholder="+91 98765 43210" value={phone} onChange={(e) => setPhone(e.target.value)} /></div>
        <button className="btn" disabled={pBusy}>{pBusy ? 'Saving...' : 'Save changes'}</button>
      </form>

      <form className="panel" onSubmit={savePassword}>
        <h2>Change password</h2>
        {wMsg.text && <p className={`alert ${wMsg.type}`}>{wMsg.text}</p>}
        <div className="field"><label>Current password</label>
          <PasswordInput value={current} onChange={(e) => setCurrent(e.target.value)} autoComplete="current-password" /></div>
        <div className="field"><label>New password</label>
          <PasswordInput value={next} onChange={(e) => setNext(e.target.value)} autoComplete="new-password" minLength={6} />
          <StrengthBar password={next} /></div>
        <div className="field"><label>Confirm new password</label>
          <PasswordInput value={confirm} onChange={(e) => setConfirm(e.target.value)} autoComplete="new-password" minLength={6} /></div>
        <button className="btn" disabled={wBusy}>{wBusy ? 'Updating...' : 'Update password'}</button>
      </form>
    </div>
  );
}
