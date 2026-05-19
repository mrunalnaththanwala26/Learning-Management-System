import { Link } from 'react-router-dom';

export default function AdminDashboard() {
  return (
    <div className="stack">
      <h1>Admin dashboard</h1>
      <p className="muted">
        Manage instructors, learners, course approvals, enrollments, and availability from one place.
      </p>
      <div className="card-grid">
        <Link className="card tile" to="/admin/users">
          <h3>User management</h3>
          <p className="muted small">Create instructors and learners (no public registration).</p>
        </Link>
        <Link className="card tile" to="/admin/courses">
          <h3>Courses</h3>
          <p className="muted small">Full CRUD, approve instructor submissions, active / deactive.</p>
        </Link>
        <Link className="card tile" to="/admin/enrollments">
          <h3>Enrollments</h3>
          <p className="muted small">Assign learners to courses.</p>
        </Link>
      </div>
    </div>
  );
}
