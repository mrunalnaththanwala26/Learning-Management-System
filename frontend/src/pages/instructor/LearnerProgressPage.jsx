import { useEffect, useMemo, useState } from 'react';
import api, { getErrorMessage } from '../../services/api.js';

export default function LearnerProgressPage() {
  const [courses, setCourses] = useState([]);
  const [courseId, setCourseId] = useState('');
  const [rows, setRows] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const loadCourses = async () => {
      try {
        const { data } = await api.get('/courses', { params: { limit: 100 } });
        setCourses(data.data || []);
      } catch (e) {
        setError(getErrorMessage(e));
      }
    };
    loadCourses();
  }, []);

  useEffect(() => {
    const load = async () => {
      if (!courseId) {
        setRows([]);
        return;
      }
      setError('');
      try {
        const { data } = await api.get('/enrollments', {
          params: { courseId, limit: 100 },
        });
        setRows(data.data || []);
      } catch (e) {
        setError(getErrorMessage(e));
      }
    };
    load();
  }, [courseId]);

  const stats = useMemo(() => {
    return rows.map((r) => {
      const prog = r.progress || [];
      const total = prog.length;
      const done = prog.filter((p) => p.status === 'COMPLETE').length;
      const active = prog.filter((p) => p.status === 'IN_PROGRESS').length;
      return { ...r, total, done, active };
    });
  }, [rows]);

  return (
    <div className="stack">
      <h1>Learner progress</h1>
      <p className="muted">Pick one of your courses to inspect enrollment progress.</p>
      {error && <div className="alert error">{error}</div>}

      <div className="card row-wrap">
        <label>
          Course
          <select value={courseId} onChange={(e) => setCourseId(e.target.value)}>
            <option value="">Select course</option>
            {courses.map((c) => (
              <option key={c._id} value={c._id}>
                {c.title}
              </option>
            ))}
          </select>
        </label>
      </div>

      <div className="card">
        <h2>Enrolled learners</h2>
        <div className="table-wrap">
          <table className="table">
            <thead>
              <tr>
                <th>Learner</th>
                <th>Complete</th>
                <th>In progress</th>
                <th>Chapters tracked</th>
              </tr>
            </thead>
            <tbody>
              {stats.map((r) => (
                <tr key={r._id}>
                  <td>{r.learnerId?.name}</td>
                  <td>{r.done}</td>
                  <td>{r.active}</td>
                  <td>{r.total}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        {!courseId && <p className="muted">Select a course to load data.</p>}
        {courseId && stats.length === 0 && <p className="muted">No enrollments yet.</p>}
      </div>
    </div>
  );
}
