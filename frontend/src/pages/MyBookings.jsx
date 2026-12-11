import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyBookings, updateBookingStatus } from '../api/api';
import { fmtDate, imgUrl } from '../utils';
import { FALLBACK_IMG } from '../constants';

export default function MyBookings() {
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = () =>
    getMyBookings().then(setBookings).catch((e) => setError(e.message)).finally(() => setLoading(false));
  useEffect(() => { load(); }, []);

  const cancel = async (id) => {
    if (!window.confirm('Cancel this booking?')) return;
    try { await updateBookingStatus(id, 'cancelled'); load(); } catch (e) { setError(e.message); }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;

  return (
    <div className="page">
      <h1>My bookings</h1>
      <p className="muted lead">Track the items you have requested.</p>
      {error && <p className="alert error">{error}</p>}
      {bookings.length === 0 && (
        <div className="empty"><h3>No bookings yet</h3><p className="muted">Find something to rent.</p><Link to="/browse" className="btn">Browse items</Link></div>
      )}
      {bookings.map((b) => (
        <div className="row" key={b._id}>
          <img className="thumb" src={imgUrl(b.listing?.images?.[0])} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          <div className="row-main">
            <strong>{b.listing?.title || 'Listing removed'}</strong>
            <p className="muted small">{fmtDate(b.startDate)} to {fmtDate(b.endDate)} · Total ₹{b.totalPrice}</p>
            <span className={`badge ${b.status}`}>{b.status}</span>
          </div>
          <div className="row-actions">
            {b.listing && <Link to={`/listings/${b.listing._id}`} className="btn btn-outline btn-sm">View item</Link>}
            {['pending', 'confirmed'].includes(b.status) && (
              <button className="btn btn-danger btn-sm" onClick={() => cancel(b._id)}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
