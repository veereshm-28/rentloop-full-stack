import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { getListings } from '../api/api';
import { useAuth } from '../context/AuthContext';
import { CATEGORIES } from '../constants';
import ListingCard from '../components/ListingCard';

export default function Home() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [q, setQ] = useState('');
  const [loc, setLoc] = useState('');
  const [featured, setFeatured] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    getListings()
      .then((l) => setFeatured(l.slice(0, 6)))
      .catch((e) => setError(e.message))
      .finally(() => setLoading(false));
  }, []);

  const search = (e) => {
    e.preventDefault();
    const p = new URLSearchParams();
    if (q) p.set('q', q);
    if (loc) p.set('location', loc);
    navigate('/browse?' + p.toString());
  };

  return (
    <>
      <section className="hero">
        <div className="page hero-inner">
          <span className="pill">🔁 Rent. Share. Save.</span>
          <h1>Rent anything,<br />anywhere nearby</h1>
          <p>Cameras, bikes, tools and more from people around you. Pay only for the days you need.</p>
          <form className="search-bar" onSubmit={search}>
            <input placeholder="What do you need? (camera, bike, drill...)" value={q} onChange={(e) => setQ(e.target.value)} />
            <input placeholder="Location" value={loc} onChange={(e) => setLoc(e.target.value)} />
            <button className="btn btn-accent btn-lg">Search</button>
          </form>
          <div className="hero-tags">
            <span>Popular:</span>
            {CATEGORIES.slice(0, 4).map((c) => (
              <Link key={c.name} to={`/browse?category=${c.name}`}>{c.name}</Link>
            ))}
          </div>
        </div>
      </section>

      <section className="page">
        <h2 className="section-title">Browse by category</h2>
        <div className="cat-grid">
          {CATEGORIES.map((c) => (
            <Link key={c.name} to={`/browse?category=${c.name}`} className="cat-card">
              <span className="cat-icon">{c.icon}</span>
              <strong>{c.name}</strong>
            </Link>
          ))}
        </div>
      </section>

      <section className="page tight">
        <div className="section-head">
          <h2 className="section-title">Featured items</h2>
          <Link to="/browse" className="link">View all →</Link>
        </div>
        {error && <p className="alert error">{error}</p>}
        <div className="grid">
          {loading
            ? [1, 2, 3].map((i) => <div key={i} className="skeleton" />)
            : featured.map((l) => <ListingCard key={l._id} listing={l} />)}
        </div>
        {!loading && !error && featured.length === 0 && <p className="muted">No items yet. Be the first to list one!</p>}
      </section>

      <section className="page tight">
        <h2 className="section-title center">How it works</h2>
        <div className="steps">
          <div className="step"><span className="step-n">1</span><h3>Find an item</h3><p className="muted">Search by name, category or location.</p></div>
          <div className="step"><span className="step-n">2</span><h3>Pick your dates</h3><p className="muted">Send a booking request. Clashing dates are blocked automatically.</p></div>
          <div className="step"><span className="step-n">3</span><h3>Get it confirmed</h3><p className="muted">The owner confirms and you collect the item.</p></div>
        </div>
      </section>

      <section className="page tight">
        <div className="cta">
          <div>
            <h2>Have something lying around?</h2>
            <p>List it on RentLoop and earn every time someone rents it.</p>
          </div>
          {user?.role === 'owner' ? (
            <Link to="/add-listing" className="btn btn-accent btn-lg">Add a listing</Link>
          ) : user ? (
            <Link to="/browse" className="btn btn-accent btn-lg">Browse items</Link>
          ) : (
            <Link to="/register" className="btn btn-accent btn-lg">Start earning</Link>
          )}
        </div>
      </section>
    </>
  );
}
