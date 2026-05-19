import { useMemo, useState } from 'react';
import { Link, useSearchParams } from 'react-router-dom';
import { LIMITS } from '../constants/validation.js';
import api, { getErrorMessage } from '../services/api.js';

export default function ResetPasswordPage() {
  const [params] = useSearchParams();
  const tokenFromUrl = useMemo(() => params.get('token') || '', [params]);

  const [password, setPassword] = useState('');
  const [confirm, setConfirm] = useState('');
  const [error, setError] = useState('');
  const [done, setDone] = useState(false);
  const [busy, setBusy] = useState(false);

  const submit = async (e) => {
    e.preventDefault();
    setError('');
    if (password.length < LIMITS.passwordMin || password.length > LIMITS.passwordMax) {
      setError(`Password must be ${LIMITS.passwordMin}–${LIMITS.passwordMax} characters.`);
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    if (!tokenFromUrl) {
      setError('Missing token. Open the link from your email.');
      return;
    }
    setBusy(true);
    try {
      await api.post('/auth/reset-password', {
        token: tokenFromUrl,
        password,
      });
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
        <h1>Set password</h1>
        <p className="muted small">
          Choose a strong password for your LMS account (works for invitations and password resets).
        </p>

        {!tokenFromUrl && !done && (
          <div className="alert error">Missing token in URL. Use the link from your email.</div>
        )}

        {done ? (
          <div className="stack">
            <div className="alert" style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46' }}>
              Password saved. You can sign in now.
            </div>
            <Link className="btn primary" to="/login">
              Go to sign in
            </Link>
          </div>
        ) : (
          <form className="form-grid" onSubmit={submit}>
            {error && <div className="alert error">{error}</div>}
            <label>
              New password
              <input
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                required
                minLength={LIMITS.passwordMin}
                maxLength={LIMITS.passwordMax}
                autoComplete="new-password"
              />
            </label>
            <label>
              Confirm password
              <input
                type="password"
                value={confirm}
                onChange={(e) => setConfirm(e.target.value)}
                required
                minLength={LIMITS.passwordMin}
                maxLength={LIMITS.passwordMax}
                autoComplete="new-password"
              />
            </label>
            <button type="submit" className="btn primary" disabled={busy || !tokenFromUrl}>
              {busy ? 'Saving…' : 'Save password'}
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
