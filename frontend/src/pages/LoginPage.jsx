import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { LIMITS, normalizeEmail } from '../constants/validation.js';
import { useAuth } from '../context/AuthContext.jsx';

export default function LoginPage() {
  const { login, errorFrom } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const homeFor = (role) =>
    role === 'ADMIN' ? '/admin' : role === 'INSTRUCTOR' ? '/instructor' : '/learner';

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    const mail = normalizeEmail(email);
    if (!mail) {
      setError('Enter your email address.');
      return;
    }
    if (mail.length > LIMITS.emailMax) {
      setError('Email is too long.');
      return;
    }
    if (!password || password.length > LIMITS.passwordMax) {
      setError(`Password must be between 1 and ${LIMITS.passwordMax} characters.`);
      return;
    }
    setBusy(true);
    try {
      const user = await login(mail, password);
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(errorFrom(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="card auth-card">
        <h1>Sign in</h1>
        <p className="muted small">
          Access is invitation-only. Use credentials issued by your administrator.
        </p>
        <form onSubmit={handleSubmit} className="form-grid">
          {error && <div className="alert error">{error}</div>}
          <label>
            Email
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              maxLength={LIMITS.emailMax}
              autoComplete="username"
            />
          </label>
          <label>
            Password
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              minLength={1}
              maxLength={LIMITS.passwordMax}
              autoComplete="current-password"
            />
          </label>
          <button type="submit" className="btn primary" disabled={busy}>
            {busy ? 'Signing in…' : 'Sign in'}
          </button>
          <p className="muted small" style={{ marginTop: '0.25rem' }}>
            <Link to="/forgot-password">Forgot password?</Link>
          </p>
        </form>
      </div>
    </div>
  );
}
