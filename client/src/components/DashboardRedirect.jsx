import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext.jsx';

const DashboardRedirect = () => {
  const { user } = useAuth();

  if (user?.role === 'admin') return <Navigate to="/admin/dashboard" replace />;
  return <Navigate to="/client/dashboard" replace />;
};

export default DashboardRedirect;
