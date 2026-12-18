import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './AuthContext.jsx';
import Layout from './components/Layout.jsx';
import Auth from './pages/Auth.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Tasks from './pages/Tasks.jsx';
import Calendar from './pages/Calendar.jsx';
import Profile from './pages/Profile.jsx';

function Private({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center-note">Loading…</p>;
  return user ? <Layout>{children}</Layout> : <Navigate to="/login" replace />;
}
function Public({ children }) {
  const { user, loading } = useAuth();
  if (loading) return <p className="center-note">Loading…</p>;
  return user ? <Navigate to="/" replace /> : children;
}

export default function App() {
  return (
    <Routes>
      <Route path="/login" element={<Public><Auth mode="login" /></Public>} />
      <Route path="/register" element={<Public><Auth mode="register" /></Public>} />
      <Route path="/" element={<Private><Dashboard /></Private>} />
      <Route path="/tasks" element={<Private><Tasks key="all" view="all" title="All tasks" subtitle="Everything on your plate, in one place." /></Private>} />
      <Route path="/upcoming" element={<Private><Tasks key="upcoming" view="upcoming" title="Upcoming" subtitle="Open tasks due in the next 7 days." /></Private>} />
      <Route path="/overdue" element={<Private><Tasks key="overdue" view="overdue" title="Overdue" subtitle="Past their due date. Pick one and clear it." /></Private>} />
      <Route path="/completed" element={<Private><Tasks key="completed" view="completed" title="Completed" subtitle="Everything you have finished. Reopen anything by unticking it." /></Private>} />
      <Route path="/calendar" element={<Private><Calendar /></Private>} />
      <Route path="/profile" element={<Private><Profile /></Private>} />
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
