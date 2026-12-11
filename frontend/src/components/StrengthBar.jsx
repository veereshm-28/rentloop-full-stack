export default function StrengthBar({ password }) {
  if (!password) return null;
  let score = 0;
  if (password.length >= 6) score++;
  if (password.length >= 10) score++;
  if (/[A-Z]/.test(password) && /[a-z]/.test(password)) score++;
  if (/\d/.test(password) && /[^A-Za-z0-9]/.test(password)) score++;
  const labels = ['Too weak', 'Weak', 'Okay', 'Good', 'Strong'];
  return (
    <div className="strength">
      <div className="strength-bars">
        {[1, 2, 3, 4].map((i) => (
          <span key={i} className={i <= score ? `on s${score}` : ''} />
        ))}
      </div>
      <small className="muted">{labels[score]}</small>
    </div>
  );
}
