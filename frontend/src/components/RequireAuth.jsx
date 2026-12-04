import { Navigate, useLocation } from 'react-router-dom';
import { useStore } from '../context/StoreContext';

const RequireAuth = ({ children, admin = false }) => {
  const { token, isAdmin } = useStore();
  const location = useLocation();

  if (!token) {
    return <Navigate to="/login" replace state={{ from: location.pathname }} />;
  }
  if (admin && !isAdmin) {
    return <Navigate to="/" replace />;
  }
  return children;
};

export default RequireAuth;
