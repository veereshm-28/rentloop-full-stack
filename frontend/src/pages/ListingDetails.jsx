import { useEffect, useState } from 'react';
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom';
import { getListing, createBooking } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { todayStr, imgUrl } from '../utils';
import { FALLBACK_IMG } from '../constants';

export default function ListingDetails() {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [listing, setListing] = useState(null);
  const [error, setError] = useState('');
  const [msg, setMsg] = useState({ type: '', text: '' });
  const [start, setStart] = useState('');
  const [end, setEnd] = useState('');
  const [busy, setBusy] = useState(false);
  const [active, setActive] = useState(0);

  useEffect(() => {
    getListing(id).then(setListing).catch((e) => setError(e.message));
  }, [id]);

  if (error) return <div className="page"><p className="alert error">{error}</p><Link to="/browse" className="link">← Back to browse</Link></div>;
  if (!listing) return <div className="page"><div className="spinner" /></div>;

  const days = start && end ? Math.max(0, Math.ceil((new Date(end) - new Date(start)) / 86400000)) : 0;
  const isOwnListing = user && listing.owner?._id === user.id;

  const handleBook = async () => {
    if (!user) {
      navigate('/login', { state: { from: location.pathname } });
      return;
    }
    setMsg({ type: '', text: '' });
    setBusy(true);
    try {
      await createBooking(listing._id, start, end);
      setMsg({ type: 'success', text: 'Booking requested! The owner will confirm it.' });
    } catch (e) {
      setMsg({ type: 'error', text: e.message });
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page">
      <Link to="/browse" className="link">← Back to browse</Link>
      <div className="details">
        <div>
          <img className="details-img" src={imgUrl(listing.images?.[active])} alt={listing.title}
            onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
          {listing.images?.length > 1 && (
            <div className="thumbs">
              {listing.images.map((im, i) => (
                <img key={i} src={imgUrl(im)} alt="" className={i === active ? 'on' : ''}
                  onClick={() => setActive(i)} onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }} />
              ))}
            </div>
          )}
          <div className="details-info">
            {listing.category && <span className="tag">{listing.category}</span>}
            <h1>{listing.title}</h1>
            <p className="muted">📍 {listing.location || 'Location not set'}</p>
            <div className="owner-chip">
              <span className="avatar">{listing.owner?.name?.[0]?.toUpperCase() || '?'}</span>
              <div><strong>{listing.owner?.name}</strong><p className="muted small">Owner</p></div>
            </div>
            <h3>About this item</h3>
            <p className="desc">{listing.description || 'No description provided.'}</p>
          </div>
        </div>

        <aside className="booking-card">
          <p className="price-big">₹{listing.pricePerDay} <small>/ day</small></p>
          {isOwnListing ? (
            <p className="muted">This is your own listing.</p>
          ) : (
            <>
              <div className="field"><label>From</label>
                <input type="date" min={todayStr()} value={start} onChange={(e) => setStart(e.target.value)} /></div>
              <div className="field"><label>To</label>
                <input type="date" min={start || todayStr()} value={end} onChange={(e) => setEnd(e.target.value)} /></div>
              {days > 0 && (
                <div className="breakdown">
                  <span>₹{listing.pricePerDay} × {days} day{days > 1 ? 's' : ''}</span>
                  <strong>₹{days * listing.pricePerDay}</strong>
                </div>
              )}
              <button className="btn btn-lg btn-block" disabled={(user && days <= 0) || busy} onClick={handleBook}>
                {user ? (busy ? 'Please wait...' : 'Request booking') : 'Login to book'}
              </button>
              <p className="muted small center">You won't be charged yet. The owner confirms first.</p>
              {msg.text && (
                <p className={`alert ${msg.type}`}>
                  {msg.text} {msg.type === 'success' && <Link to="/my-bookings" className="link">View my bookings</Link>}
                </p>
              )}
            </>
          )}
        </aside>
      </div>
    </div>
  );
}
