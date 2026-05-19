import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api, { getErrorMessage } from '../../services/api.js';

export default function MyCoursesPage() {
  const [courses, setCourses] = useState([]);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setError('');
      try {
        const { data } = await api.get('/courses', { params: { limit: 50 } });
        setCourses(data.data || []);
      } catch (e) {
        setError(getErrorMessage(e));
      }
    };
    load();
  }, []);

  return (
    <div className="stack">
      <h1>My courses</h1>
      {error && <div className="alert error">{error}</div>}
      <div className="card-grid">
        {courses.map((c) => (
          <Link key={c._id} className="card tile" to={`/learner/courses/${c._id}`}>
            <h3>{c.title}</h3>
            <p className="muted small">{c.description?.slice(0, 120)}</p>
          </Link>
        ))}
      </div>
      {courses.length === 0 && <p className="muted">No enrollments yet.</p>}
    </div>
  );
}
