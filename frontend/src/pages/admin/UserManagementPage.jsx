import { useEffect, useState } from 'react';
import { LIMITS, normalizeEmail } from '../../constants/validation.js';
import api, { getErrorMessage } from '../../services/api.js';

const emptyForm = { name: '', email: '', password: '', role: 'LEARNER' };

export default function UserManagementPage() {
  const [users, setUsers] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyForm);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [busy, setBusy] = useState(false);

  const load = async () => {
    setError('');
    try {
      const { data } = await api.get('/users', { params: { page, limit: 10 } });
      setUsers(data.data);
      setPagination(data.pagination || {});
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps -- page triggers refetch
  }, [page]);

  const createUser = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    setSuccess('');
    const name = form.name.trim();
    const mail = normalizeEmail(form.email);
    const pw = form.password.trim();
    if (name.length < LIMITS.nameMin || name.length > LIMITS.nameMax) {
      setError(`Name must be ${LIMITS.nameMin}–${LIMITS.nameMax} characters.`);
      setBusy(false);
      return;
    }
    if (!mail) {
      setError('Enter an email address.');
      setBusy(false);
      return;
    }
    if (mail.length > LIMITS.emailMax) {
      setError('Email is too long.');
      setBusy(false);
      return;
    }
    if (pw.length > 0 && pw.length < LIMITS.passwordMin) {
      setError(`Password must be at least ${LIMITS.passwordMin} characters, or leave blank to email a setup link.`);
      setBusy(false);
      return;
    }
    if (pw.length > LIMITS.passwordMax) {
      setError(`Password must be at most ${LIMITS.passwordMax} characters.`);
      setBusy(false);
      return;
    }
    try {
      const payload = {
        name,
        email: mail,
        role: form.role,
      };
      if (pw.length >= LIMITS.passwordMin) {
        payload.password = pw;
      }
      const { data } = await api.post('/users', payload);
      setForm(emptyForm);
      setSuccess(data.message || 'User created.');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this user?')) return;
    setError('');
    try {
      await api.delete(`/users/${id}`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="stack">
      <h1>Users</h1>
      {error && <div className="alert error">{error}</div>}
      {success && (
        <div
          className="alert"
          style={{ background: '#ecfdf5', borderColor: '#a7f3d0', color: '#065f46' }}
        >
          {success}
        </div>
      )}

      <div className="card">
        <h2>Create instructor or learner</h2>
        <form className="form-grid" onSubmit={createUser}>
          <label>
            Name
            <input
              value={form.name}
              onChange={(e) => setForm({ ...form, name: e.target.value })}
              required
              minLength={LIMITS.nameMin}
              maxLength={LIMITS.nameMax}
            />
          </label>
          <label>
            Email
            <input
              type="email"
              value={form.email}
              onChange={(e) => setForm({ ...form, email: e.target.value })}
              required
              maxLength={LIMITS.emailMax}
            />
          </label>
          <label>
            Password (optional)
            <input
              type="password"
              value={form.password}
              onChange={(e) => setForm({ ...form, password: e.target.value })}
              minLength={LIMITS.passwordMin}
              maxLength={LIMITS.passwordMax}
              placeholder="Leave blank to email a setup link"
              autoComplete="new-password"
            />
            <span className="muted small">
              If empty, we email the user a secure link to choose their password (requires Gmail in API
              .env).
            </span>
          </label>
          <label>
            Role
            <select
              value={form.role}
              onChange={(e) => setForm({ ...form, role: e.target.value })}
            >
              <option value="INSTRUCTOR">Instructor</option>
              <option value="LEARNER">Learner</option>
            </select>
          </label>
          <button className="btn primary" type="submit" disabled={busy}>
            Create user
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Directory</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Role</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {users.map((u) => (
                <tr key={u._id}>
                  <td>{u.name}</td>
                  <td>{u.email}</td>
                  <td>{u.role}</td>
                  <td>
                    {u.role !== 'ADMIN' && (
                      <button type="button" className="btn danger ghost" onClick={() => remove(u._id)}>
                        Delete
                      </button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="row-between">
          <button
            type="button"
            className="btn ghost"
            disabled={!pagination.hasPrev}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            Previous
          </button>
          <span className="muted small">
            Page {pagination.page || 1} / {pagination.pages || 1}
          </span>
          <button
            type="button"
            className="btn ghost"
            disabled={!pagination.hasNext}
            onClick={() => setPage((p) => p + 1)}
          >
            Next
          </button>
        </div>
      </div>
    </div>
  );
}
