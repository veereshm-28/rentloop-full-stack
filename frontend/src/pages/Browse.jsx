import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { getListings } from '../api/api';
import { CATEGORIES } from '../constants';
import ListingCard from '../components/ListingCard';

export default function Browse() {
  const [params] = useSearchParams();
  const [q, setQ] = useState(params.get('q') || '');
  const [location, setLocation] = useState(params.get('location') || '');
  const [category, setCategory] = useState(params.get('category') || '');
  const [maxPrice, setMaxPrice] = useState('');
  const [sort, setSort] = useState('new');
  const [listings, setListings] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    let cancelled = false;
    setLoading(true);
    setError('');
    const t = setTimeout(() => {
      getListings({ q, location, category, maxPrice, sort })
        .then((l) => !cancelled && setListings(l))
        .catch((e) => !cancelled && setError(e.message))
        .finally(() => !cancelled && setLoading(false));
    }, 300);
    return () => { cancelled = true; clearTimeout(t); };
  }, [q, location, category, maxPrice, sort]);

  const clear = () => { setQ(''); setLocation(''); setCategory(''); setMaxPrice(''); setSort('new'); };
  const hasFilters = q || location || category || maxPrice || sort !== 'new';

  return (
    <div className="page">
      <h1>Browse items</h1>
      <p className="muted lead">Find something to rent near you.</p>

      <div className="filters-card">
        <input placeholder="🔍 Search items" value={q} onChange={(e) => setQ(e.target.value)} />
        <input placeholder="📍 Location" value={location} onChange={(e) => setLocation(e.target.value)} />
        <input type="number" min="0" placeholder="Max price / day (₹)" value={maxPrice} onChange={(e) => setMaxPrice(e.target.value)} />
        <select value={sort} onChange={(e) => setSort(e.target.value)}>
          <option value="new">Newest first</option>
          <option value="priceAsc">Price: low to high</option>
          <option value="priceDesc">Price: high to low</option>
        </select>
      </div>

      <div className="chips">
        <button className={`chip ${!category ? 'active' : ''}`} onClick={() => setCategory('')}>All</button>
        {CATEGORIES.map((c) => (
          <button key={c.name} className={`chip ${category === c.name ? 'active' : ''}`} onClick={() => setCategory(c.name)}>
            {c.icon} {c.name}
          </button>
        ))}
      </div>

      {error && <p className="alert error">{error}</p>}
      {!loading && !error && (
        <p className="muted small result-count">
          {listings.length} item{listings.length === 1 ? '' : 's'} found
          {hasFilters && <button className="link-btn" onClick={clear}> · Clear filters</button>}
        </p>
      )}

      <div className="grid">
        {loading
          ? [1, 2, 3, 4, 5, 6].map((i) => <div key={i} className="skeleton" />)
          : listings.map((l) => <ListingCard key={l._id} listing={l} />)}
      </div>

      {!loading && !error && listings.length === 0 && (
        <div className="empty">
          <h3>No items found</h3>
          <p className="muted">Try different words or clear the filters.</p>
          <button className="btn" onClick={clear}>Clear filters</button>
        </div>
      )}
    </div>
  );
}
