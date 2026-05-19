import { Link } from 'react-router-dom';

export default function LearnerDashboard() {
  return (
    <div className="stack">
      <h1>Welcome back</h1>
      <p className="muted">Continue learning where you left off.</p>
      <div className="card-grid">
        <Link className="card tile" to="/learner/courses">
          <h3>My courses</h3>
          <p className="muted small">Browse chapters and update your progress.</p>
        </Link>
      </div>
    </div>
  );
}
