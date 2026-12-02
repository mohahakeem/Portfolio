import { Navigate, Route, Routes } from 'react-router-dom';
import { useAuth } from './context/AuthContext.jsx';
import PublicHome from './pages/PublicHome.jsx';
import AdminLogin from './pages/admin/AdminLogin.jsx';
import AdminDashboard from './pages/admin/AdminDashboard.jsx';
import ResourceManager from './pages/admin/ResourceManager.jsx';
import Messages from './pages/admin/Messages.jsx';
import AdminLayout from './layouts/AdminLayout.jsx';

function Protected({ children }) {
  const { admin, checking } = useAuth();
  if (checking) return <div className="screen-state">Checking your session…</div>;
  return admin ? children : <Navigate to="/admin/login" replace />;
}

export default function App() {
  return (
    <Routes>
      <Route path="/" element={<PublicHome />} />
      <Route path="/admin/login" element={<AdminLogin />} />
      <Route
        path="/admin"
        element={
          <Protected>
            <AdminLayout />
          </Protected>
        }
      >
        <Route index element={<AdminDashboard />} />
        <Route path="dashboard" element={<AdminDashboard />} />
        <Route path="messages" element={<Messages />} />
        <Route path=":resource" element={<ResourceManager />} />
      </Route>
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}
