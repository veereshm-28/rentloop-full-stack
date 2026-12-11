import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { getMyListings, getOwnerBookings, updateBookingStatus, deleteListing } from '../api/api';
import { fmtDate, imgUrl } from '../utils';
import { FALLBACK_IMG } from '../constants';

export default function Dashboard() {
  const [listings, setListings] = useState([]);
  const [bookings, setBookings] = useState([]);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const load = async () => {
    try {
      const [l, b] = await Promise.all([getMyListings(), getOwnerBookings()]);
      setListings(l);
      setBookings(b);
    } catch (e) {
      setError(e.message);
    } finally {
      setLoading(false);
    }
  };
  useEffect(() => { load(); }, []);

  const changeStatus = async (id, status) => {
    setError('');
    try { await updateBookingStatus(id, status); load(); } catch (e) { setError(e.message); }
  };
  const remove = async (id) => {
    if (!window.confirm('Delete this listing?')) return;
    setError('');
    try { await deleteListing(id); load(); } catch (e) { setError(e.message); }
  };

  if (loading) return <div className="page"><div className="spinner" /></div>;

  const pending = bookings.filter((b) => b.status === 'pending').length;
  const earnings = bookings
    .filter((b) => ['confirmed', 'completed'].includes(b.status))
    .reduce((sum, b) => sum + (b.totalPrice || 0), 0);

  return (
    <div className="page">
      <div className="section-head">
        <div><h1>Owner dashboard</h1><p className="muted">Manage your items and booking requests.</p></div>
        <Link to="/add-listing" className="btn">+ Add listing</Link>
      </div>
      {error && <p className="alert error">{error}</p>}

      <div className="stats">
        <div className="stat"><span>Listings</span><strong>{listings.length}</strong></div>
        <div className="stat"><span>Pending requests</span><strong>{pending}</strong></div>
        <div className="stat"><span>Total bookings</span><strong>{bookings.length}</strong></div>
        <div className="stat"><span>Earnings</span><strong>₹{earnings}</strong></div>
      </div>

      <h2 className="section-title">My listings</h2>
      {listings.length === 0 && <div className="empty"><p className="muted">No listings yet.</p><Link to="/add-listing" className="btn">Add your first listing</Link></div>}
      {listings.map((l) => (
        <div className="row" key={l._id}>
          <img className="thumb" src={imgUrl(l.images?.[0])} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          <div className="row-main">
            <strong>{l.title}</strong>
            <p className="muted small">{l.location} · ₹{l.pricePerDay}/day</p>
          </div>
          <div className="row-actions">
            <Link to={`/listings/${l._id}`} className="btn btn-outline btn-sm">View</Link>
            <button className="btn btn-danger btn-sm" onClick={() => remove(l._id)}>Delete</button>
          </div>
        </div>
      ))}

      <h2 className="section-title">Booking requests</h2>
      {bookings.length === 0 && <div className="empty"><p className="muted">No booking requests yet.</p></div>}
      {bookings.map((b) => (
        <div className="row" key={b._id}>
          <img className="thumb" src={imgUrl(b.listing?.images?.[0])} alt="" onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          <div className="row-main">
            <strong>{b.listing?.title}</strong>
            <p className="muted small">
              {b.renter?.name} ({b.renter?.email}) · {fmtDate(b.startDate)} to {fmtDate(b.endDate)} · ₹{b.totalPrice}
            </p>
            <span className={`badge ${b.status}`}>{b.status}</span>
          </div>
          <div className="row-actions">
            {b.status === 'pending' && <button className="btn btn-sm" onClick={() => changeStatus(b._id, 'confirmed')}>Confirm</button>}
            {b.status === 'confirmed' && <button className="btn btn-sm" onClick={() => changeStatus(b._id, 'completed')}>Mark completed</button>}
            {['pending', 'confirmed'].includes(b.status) && (
              <button className="btn btn-danger btn-sm" onClick={() => changeStatus(b._id, 'cancelled')}>Cancel</button>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}
