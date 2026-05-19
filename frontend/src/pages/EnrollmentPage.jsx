import { useEffect, useState } from 'react';
import api, { getErrorMessage } from '../services/api.js';

export default function EnrollmentPage() {
  const [learners, setLearners] = useState([]);
  const [courses, setCourses] = useState([]);
  const [items, setItems] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [learnerId, setLearnerId] = useState('');
  const [courseId, setCourseId] = useState('');
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const loadRefs = async () => {
    try {
      const [u, c] = await Promise.all([
        api.get('/users', { params: { role: 'LEARNER', limit: 100 } }),
        api.get('/courses', { params: { limit: 100 } }),
      ]);
      setLearners(u.data.data || []);
      setCourses(c.data.data || []);
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const load = async () => {
    setError('');
    try {
      const { data } = await api.get('/enrollments', { params: { page, limit: 10 } });
      setItems(data.data);
      setPagination(data.pagination || {});
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    loadRefs();
  }, []);

  useEffect(() => {
    load();
  }, [page]);

  const enroll = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    try {
      await api.post('/enrollments', { learnerId, courseId });
      setLearnerId('');
      setCourseId('');
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="stack">
      <h1>Enrollments</h1>
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        <h2>Enroll learner in course</h2>
        <form className="form-grid" onSubmit={enroll}>
          <label>
            Learner
            <select value={learnerId} onChange={(e) => setLearnerId(e.target.value)} required>
              <option value="">Select learner</option>
              {learners.map((u) => (
                <option key={u._id} value={u._id}>
                  {u.name} ({u.email})
                </option>
              ))}
            </select>
          </label>
          <label>
            Course
            <select value={courseId} onChange={(e) => setCourseId(e.target.value)} required>
              <option value="">Select course</option>
              {courses.map((c) => (
                <option key={c._id} value={c._id}>
                  {c.title}
                </option>
              ))}
            </select>
          </label>
          <button className="btn primary" type="submit" disabled={busy}>
            Enroll
          </button>
        </form>
      </div>

      <div className="card">
        <h2>Records</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Course</th>
                <th>Updated</th>
              </tr>
            </thead>
            <tbody>
              {items.map((row) => (
                <tr key={row._id}>
                  <td>{row.learnerId?.name}</td>
                  <td>{row.courseId?.title}</td>
                  <td>{new Date(row.updatedAt).toLocaleString()}</td>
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
