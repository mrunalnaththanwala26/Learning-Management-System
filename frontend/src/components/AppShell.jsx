import { Link, Outlet, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

function NavLink({ to, children }) {
  return (
    <Link className="nav-link" to={to}>
      {children}
    </Link>
  );
}

export function AppShell() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate('/login');
  };

  const role = user?.role;

  return (
    <div className="app-shell">
      <header className="top-bar">
        <div className="brand">
          <Link to="/">LMS Studio</Link>
          <span className="badge-role">{role}</span>
        </div>
        <nav className="nav-main">
          {role === 'ADMIN' && (
            <>
              <NavLink to="/admin">Dashboard</NavLink>
              <NavLink to="/admin/users">Users</NavLink>
              <NavLink to="/admin/courses">Courses</NavLink>
              <NavLink to="/admin/enrollments">Enrollments</NavLink>
            </>
          )}
          {role === 'INSTRUCTOR' && (
            <>
              <NavLink to="/instructor">Dashboard</NavLink>
              <NavLink to="/instructor/courses">Courses</NavLink>
              <NavLink to="/instructor/enrollments">Enrollments</NavLink>
              <NavLink to="/instructor/progress">Learner progress</NavLink>
            </>
          )}
          {role === 'LEARNER' && (
            <>
              <NavLink to="/learner">Dashboard</NavLink>
              <NavLink to="/learner/courses">My courses</NavLink>
            </>
          )}
        </nav>
        <div className="user-meta">
          <span className="muted">{user?.name}</span>
          <button type="button" className="btn ghost" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>
      <main className="page-content">
        <Outlet />
      </main>
    </div>
  );
}
