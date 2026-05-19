import { useState } from 'react';
import { Link } from 'react-router-dom';
import { LIMITS, normalizeEmail } from '../constants/validation.js';
import api, { getErrorMessage } from '../services/api.js';

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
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
    setBusy(true);
    try {
      await api.post('/auth/forgot-password', { email: mail });
      setDone(true);
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="auth-layout">
      <div className="card auth-card">
        <h1>Forgot password</h1>
        <p className="muted small">
          Enter your account email. If it exists in our system, we will send a reset link.
        </p>

        {done ? (
          <div className="stack">
            <div className="alert" style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46' }}>
              Check your inbox for further instructions.
            </div>
            <Link className="btn ghost" to="/login">
              Back to sign in
            </Link>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            {error && <div className="alert error">{error}</div>}
            <label>
              Email
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                maxLength={LIMITS.emailMax}
                autoComplete="email"
              />
            </label>
            <button type="submit" className="btn primary" disabled={busy}>
              {busy ? 'Sending…' : 'Send reset link'}
            </button>
          </form>
        )}

        {!done && (
          <p className="muted small" style={{ marginTop: '1rem' }}>
            <Link to="/login">← Back to sign in</Link>
          </p>
        )}
      </div>
    </div>
  );
}
