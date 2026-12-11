import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="footer">
      <div className="footer-inner">
        <div>
          <div className="logo"><span className="logo-mark">R</span> RentLoop</div>
          <p className="muted small">Rent what you need. Earn from what you own.</p>
        </div>
        <div className="footer-links">
          <Link to="/">Home</Link>
          <Link to="/browse">Browse</Link>
          <Link to="/register">Sign up</Link>
        </div>
      </div>
      <p className="muted small footer-copy">© {new Date().getFullYear()} RentLoop</p>
    </footer>
  );
}
