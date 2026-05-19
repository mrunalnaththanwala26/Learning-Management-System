import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { LIMITS } from '../constants/validation.js';
import api, { getErrorMessage } from '../services/api.js';
import { useAuth } from '../context/AuthContext.jsx';

const emptyCreate = { title: '', description: '', createdBy: '', approvalStatus: '', activeStatus: '' };

/**
 * Unified course list + create — behavior depends on role (ADMIN vs INSTRUCTOR).
 */
export default function CoursesPage({ basePath = '/admin' }) {
  const { user } = useAuth();
  const [courses, setCourses] = useState([]);
  const [instructors, setInstructors] = useState([]);
  const [pagination, setPagination] = useState({});
  const [page, setPage] = useState(1);
  const [form, setForm] = useState(emptyCreate);
  const [filter, setFilter] = useState({ approvalStatus: '', activeStatus: '' });
  const [error, setError] = useState('');
  const [busy, setBusy] = useState(false);

  const isAdmin = user.role === 'ADMIN';

  const load = async () => {
    setError('');
    try {
      const params = { page, limit: 10 };
      if (isAdmin && filter.approvalStatus) params.approvalStatus = filter.approvalStatus;
      if (isAdmin && filter.activeStatus) params.activeStatus = filter.activeStatus;

      const { data } = await api.get('/courses', { params });
      setCourses(data.data);
      setPagination(data.pagination || {});
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  useEffect(() => {
    load();
  }, [page, filter.approvalStatus, filter.activeStatus]);

  useEffect(() => {
    const loadInstructors = async () => {
      if (!isAdmin) return;
      try {
        const { data } = await api.get('/users', { params: { role: 'INSTRUCTOR', limit: 100 } });
        setInstructors(data.data || []);
      } catch {
        /* ignore */
      }
    };
    loadInstructors();
  }, [isAdmin]);

  const createCourse = async (e) => {
    e.preventDefault();
    setBusy(true);
    setError('');
    const title = form.title.trim();
    const description = form.description ?? '';
    if (title.length < LIMITS.courseTitleMin || title.length > LIMITS.courseTitleMax) {
      setError(`Title must be ${LIMITS.courseTitleMin}–${LIMITS.courseTitleMax} characters.`);
      setBusy(false);
      return;
    }
    if (description.length > LIMITS.courseDescriptionMax) {
      setError(`Description must be at most ${LIMITS.courseDescriptionMax} characters.`);
      setBusy(false);
      return;
    }
    if (isAdmin && !form.createdBy) {
      setError('Select an instructor for this course.');
      setBusy(false);
      return;
    }
    try {
      const payload = { title, description };
      if (isAdmin) {
        payload.createdBy = form.createdBy;
        if (form.approvalStatus) payload.approvalStatus = form.approvalStatus;
        if (form.activeStatus) payload.activeStatus = form.activeStatus;
      }
      await api.post('/courses', payload);
      setForm(emptyCreate);
      await load();
    } catch (err) {
      setError(getErrorMessage(err));
    } finally {
      setBusy(false);
    }
  };

  const approve = async (id) => {
    setError('');
    try {
      await api.patch(`/courses/${id}/approve`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const setActive = async (id, activeStatus) => {
    setError('');
    try {
      await api.patch(`/courses/${id}/active-status`, { activeStatus });
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  const remove = async (id) => {
    if (!confirm('Delete this course and related chapters/enrollments?')) return;
    setError('');
    try {
      await api.delete(`/courses/${id}`);
      await load();
    } catch (e) {
      setError(getErrorMessage(e));
    }
  };

  return (
    <div className="stack">
      <h1>Courses</h1>
      {error && <div className="alert error">{error}</div>}

      <div className="card">
        <h2>Create course</h2>
        <form className="form-grid" onSubmit={createCourse}>
          <label>
            Title
            <input
              value={form.title}
              onChange={(e) => setForm({ ...form, title: e.target.value })}
              required
              minLength={LIMITS.courseTitleMin}
              maxLength={LIMITS.courseTitleMax}
            />
          </label>
          <label className="span-2">
            Description
            <textarea
              rows={3}
              value={form.description}
              onChange={(e) => setForm({ ...form, description: e.target.value })}
              maxLength={LIMITS.courseDescriptionMax}
            />
          </label>
          {isAdmin && (
            <>
              <label>
                Instructor (owner)
                <select
                  required
                  value={form.createdBy}
                  onChange={(e) => setForm({ ...form, createdBy: e.target.value })}
                >
                  <option value="">Select instructor</option>
                  {instructors.map((i) => (
                    <option key={i._id} value={i._id}>
                      {i.name} ({i.email})
                    </option>
                  ))}
                </select>
              </label>
              <label>
                Approval (optional)
                <select
                  value={form.approvalStatus}
                  onChange={(e) => setForm({ ...form, approvalStatus: e.target.value })}
                >
                  <option value="">Default approved</option>
                  <option value="PENDING">PENDING</option>
                  <option value="APPROVED">APPROVED</option>
                </select>
              </label>
              <label>
                Availability (optional)
                <select
                  value={form.activeStatus}
                  onChange={(e) => setForm({ ...form, activeStatus: e.target.value })}
                >
                  <option value="">Default active</option>
                  <option value="ACTIVE">ACTIVE</option>
                  <option value="DEACTIVE">DEACTIVE</option>
                </select>
              </label>
            </>
          )}
          <button className="btn primary" type="submit" disabled={busy}>
            Create course
          </button>
        </form>
      </div>

      {isAdmin && (
        <div className="card row-wrap">
          <label>
            Filter approval
            <select
              value={filter.approvalStatus}
              onChange={(e) => setFilter({ ...filter, approvalStatus: e.target.value })}
            >
              <option value="">All</option>
              <option value="PENDING">PENDING</option>
              <option value="APPROVED">APPROVED</option>
            </select>
          </label>
          <label>
            Filter availability
            <select
              value={filter.activeStatus}
              onChange={(e) => setFilter({ ...filter, activeStatus: e.target.value })}
            >
              <option value="">All</option>
              <option value="ACTIVE">ACTIVE</option>
              <option value="DEACTIVE">DEACTIVE</option>
            </select>
          </label>
        </div>
      )}

      <div className="card">
        <h2>Catalog</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Title</th>
                <th>Owner</th>
                <th>Approval</th>
                <th>Status</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {courses.map((c) => (
                <tr key={c._id}>
                  <td>{c.title}</td>
                  <td>{c.createdBy?.name || c.createdBy}</td>
                  <td>{c.approvalStatus}</td>
                  <td>{c.activeStatus}</td>
                  <td className="actions">
                    <Link className="btn ghost" to={`${basePath}/courses/${c._id}/chapters`}>
                      Chapters
                    </Link>
                    {isAdmin && c.approvalStatus === 'PENDING' && (
                      <button type="button" className="btn ghost" onClick={() => approve(c._id)}>
                        Approve
                      </button>
                    )}
                    {isAdmin && (
                      <button
                        type="button"
                        className="btn ghost"
                        onClick={() =>
                          setActive(c._id, c.activeStatus === 'ACTIVE' ? 'DEACTIVE' : 'ACTIVE')
                        }
                      >
                        Toggle active
                      </button>
                    )}
                    <button type="button" className="btn danger ghost" onClick={() => remove(c._id)}>
                      Delete
                    </button>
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
