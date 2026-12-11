import { useEffect, useRef, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { createListing, uploadImages } from '../api/api';
import { CATEGORIES } from '../constants';
import { resizeImage } from '../utils';

const MAX = 5;

export default function AddListing() {
  const navigate = useNavigate();
  const fileRef = useRef(null);
  const [form, setForm] = useState({
    title: '', category: CATEGORIES[0].name, pricePerDay: '', location: '', description: '',
  });
  const [photos, setPhotos] = useState([]); // { file, preview }
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);
  const set = (k) => (e) => setForm({ ...form, [k]: e.target.value });

  // free the preview memory when leaving the page
  useEffect(() => () => photos.forEach((p) => URL.revokeObjectURL(p.preview)), []); // eslint-disable-line

  const pick = (e) => {
    setError('');
    const chosen = Array.from(e.target.files || []);
    e.target.value = '';
    const images = chosen.filter((f) => f.type.startsWith('image/'));
    if (images.length < chosen.length) setError('Some files were skipped because they are not images.');
    const room = MAX - photos.length;
    if (images.length > room) setError(`You can add up to ${MAX} photos.`);
    const added = images.slice(0, room).map((file) => ({ file, preview: URL.createObjectURL(file) }));
    setPhotos([...photos, ...added]);
  };

  const remove = (i) => {
    URL.revokeObjectURL(photos[i].preview);
    setPhotos(photos.filter((_, idx) => idx !== i));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setBusy(true);
    try {
      let images = [];
      if (photos.length) {
        const blobs = await Promise.all(photos.map((p) => resizeImage(p.file)));
        images = await uploadImages(blobs);
      }
      await createListing({
        title: form.title,
        category: form.category,
        pricePerDay: Number(form.pricePerDay),
        location: form.location,
        description: form.description,
        images,
      });
      navigate('/dashboard');
    } catch (err) {
      setError(err.message);
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="page narrow">
      <h1>Add a listing</h1>
      <p className="muted lead">Tell renters what you are offering.</p>
      <form className="panel" onSubmit={handleSubmit}>
        {error && <p className="alert error">{error}</p>}

        <div className="field">
          <label>Photos (up to {MAX})</label>
          <input ref={fileRef} type="file" accept="image/*" multiple hidden onChange={pick} />
          {photos.length < MAX && (
            <button type="button" className="drop" onClick={() => fileRef.current.click()}>
              <span className="drop-icon">📷</span>
              <strong>Click to choose photos</strong>
              <small className="muted">From your computer or phone. JPG, PNG or WEBP.</small>
            </button>
          )}
          {photos.length > 0 && (
            <div className="previews">
              {photos.map((p, i) => (
                <div className="prev" key={p.preview}>
                  <img src={p.preview} alt="" />
                  {i === 0 && <span className="cover-tag">Cover</span>}
                  <button type="button" className="prev-x" onClick={() => remove(i)} aria-label="Remove">✕</button>
                </div>
              ))}
            </div>
          )}
          {photos.length > 0 && <small className="muted">The first photo is shown on the listing card.</small>}
        </div>

        <div className="field"><label>Title</label>
          <input placeholder="e.g. Canon DSLR Camera" value={form.title} onChange={set('title')} required /></div>
        <div className="two-col">
          <div className="field"><label>Category</label>
            <select value={form.category} onChange={set('category')}>
              {CATEGORIES.map((c) => <option key={c.name}>{c.name}</option>)}
            </select></div>
          <div className="field"><label>Price per day (₹)</label>
            <input type="number" min="1" placeholder="500" value={form.pricePerDay} onChange={set('pricePerDay')} required /></div>
        </div>
        <div className="field"><label>Location</label>
          <input placeholder="City or area" value={form.location} onChange={set('location')} required /></div>
        <div className="field"><label>Description</label>
          <textarea rows="4" placeholder="What is included? Condition? Any rules?" value={form.description} onChange={set('description')} /></div>

        <button className="btn btn-lg" disabled={busy}>
          {busy ? (photos.length ? 'Uploading photos...' : 'Saving...') : 'Publish listing'}
        </button>
      </form>
    </div>
  );
}
