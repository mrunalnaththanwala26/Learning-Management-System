import { Link } from 'react-router-dom';

export default function InstructorDashboard() {
  return (
    <div className="stack">
      <h1>Instructor workspace</h1>
      <p className="muted">
        Author courses (pending approval), maintain chapters, enroll learners, and monitor progress.
      </p>
      <div className="card-grid">
        <Link className="card tile" to="/instructor/courses">
          <h3>Courses</h3>
          <p className="muted small">Create and edit your catalog entries.</p>
        </Link>
        <Link className="card tile" to="/instructor/enrollments">
          <h3>Enrollments</h3>
          <p className="muted small">Seat learners on your approved paths.</p>
        </Link>
        <Link className="card tile" to="/instructor/progress">
          <h3>Learner progress</h3>
          <p className="muted small">Per-course chapter completion overview.</p>
        </Link>
      </div>
    </div>
  );
}
