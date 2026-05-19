import { Navigate, Outlet, Route, Routes } from 'react-router-dom';
import { AppShell } from './components/AppShell.jsx';
import { ProtectedRoute } from './components/ProtectedRoute.jsx';
import { RoleRoute } from './components/RoleRoute.jsx';
import { useAuth } from './context/AuthContext.jsx';
import LoginPage from './pages/LoginPage.jsx';
import ForgotPasswordPage from './pages/ForgotPasswordPage.jsx';
import ResetPasswordPage from './pages/ResetPasswordPage.jsx';
import HomeRedirect from './pages/HomeRedirect.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import UserManagementPage from './pages/admin/UserManagementPage.jsx';
import CoursesPage from './pages/CoursesPage.jsx';
import ChaptersPage from './pages/ChaptersPage.jsx';
import EnrollmentPage from './pages/EnrollmentPage.jsx';
import InstructorDashboard from './pages/instructor/InstructorDashboard.jsx';
import LearnerProgressPage from './pages/instructor/LearnerProgressPage.jsx';
import LearnerDashboard from './pages/learner/LearnerDashboard.jsx';
import MyCoursesPage from './pages/learner/MyCoursesPage.jsx';
import CourseStudyPage from './pages/learner/CourseStudyPage.jsx';

function PublicOnly() {
  const { user, loading } = useAuth();

  if (loading) {
    return (
      <div className="center-screen">
        <p className="muted">Loading session…</p>
      </div>
    );
  }

  if (user) {
    return <Navigate to="/" replace />;
  }

  return <Outlet />;
}

export default function App() {
  return (
    <Routes>
      <Route element={<PublicOnly />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/forgot-password" element={<ForgotPasswordPage />} />
        <Route path="/reset-password" element={<ResetPasswordPage />} />
      </Route>

      <Route element={<ProtectedRoute />}>
        <Route path="/" element={<HomeRedirect />} />

        <Route element={<AppShell />}>
          <Route element={<RoleRoute allowed={['ADMIN']} />}>
            <Route path="/admin" element={<AdminDashboard />} />
            <Route path="/admin/users" element={<UserManagementPage />} />
            <Route path="/admin/courses" element={<CoursesPage basePath="/admin" />} />
            <Route
              path="/admin/courses/:courseId/chapters"
              element={<ChaptersPage backPath="/admin/courses" />}
            />
            <Route path="/admin/enrollments" element={<EnrollmentPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['INSTRUCTOR']} />}>
            <Route path="/instructor" element={<InstructorDashboard />} />
            <Route path="/instructor/courses" element={<CoursesPage basePath="/instructor" />} />
            <Route
              path="/instructor/courses/:courseId/chapters"
              element={<ChaptersPage backPath="/instructor/courses" />}
            />
            <Route path="/instructor/enrollments" element={<EnrollmentPage />} />
            <Route path="/instructor/progress" element={<LearnerProgressPage />} />
          </Route>

          <Route element={<RoleRoute allowed={['LEARNER']} />}>
            <Route path="/learner" element={<LearnerDashboard />} />
            <Route path="/learner/courses" element={<MyCoursesPage />} />
            <Route path="/learner/courses/:courseId" element={<CourseStudyPage />} />
          </Route>
        </Route>
      </Route>

      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
