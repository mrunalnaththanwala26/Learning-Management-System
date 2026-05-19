import { Navigate, Outlet } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

/** Requires one of `allowed` roles. */
export function RoleRoute({ allowed }) {
  const { user } = useAuth();

  if (!allowed.includes(user.role)) {
    const home =
      user.role === 'ADMIN'
        ? '/admin'
        : user.role === 'INSTRUCTOR'
          ? '/instructor'
          : '/learner';
    return <Navigate to={home} replace />;
  }

  return <Outlet />;
}
