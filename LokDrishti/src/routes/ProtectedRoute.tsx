import { Navigate, Outlet } from 'react-router-dom';

interface Props {
  isAuthenticated: boolean;
  redirectTo?: string;
}

const ProtectedRoute = ({ isAuthenticated, redirectTo = '/login' }: Props) => {
  if (!isAuthenticated) {
    return <Navigate to={redirectTo} replace />;
  }
  return <Outlet />;
};

export default ProtectedRoute;
