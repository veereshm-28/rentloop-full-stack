import { Link } from 'react-router-dom';
import { FALLBACK_IMG } from '../constants';
import { imgUrl } from '../utils';

export default function ListingCard({ listing }) {
  return (
    <Link to={`/listings/${listing._id}`} className="card">
      <div className="card-img">
        <img
          src={imgUrl(listing.images?.[0])}
          alt={listing.title}
          loading="lazy"
          onError={(e) => { e.currentTarget.src = FALLBACK_IMG; }}
        />
        {listing.category && <span className="card-cat">{listing.category}</span>}
        <span className="card-price">₹{listing.pricePerDay}<small>/day</small></span>
      </div>
      <div className="card-body">
        <h3>{listing.title}</h3>
        <p className="muted small">📍 {listing.location || 'Location not set'}</p>
        {listing.owner?.name && <p className="muted small">Listed by {listing.owner.name}</p>}
      </div>
    </Link>
  );
}
