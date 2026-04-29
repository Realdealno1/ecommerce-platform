import { useUser } from '@clerk/clerk-react';
import { Navigate } from 'react-router-dom';

function ProtectedRoute({ children, adminOnly = false }) {
  const { isSignedIn, isLoaded, user } = useUser();

  if (!isLoaded) return null;
  if (!isSignedIn) return <Navigate to="/login" replace />;

  // For admin check, we use publicMetadata set in Clerk dashboard
  if (adminOnly && user?.publicMetadata?.role !== 'admin') {
    return <Navigate to="/" replace />;
  }

  return children;
}

export default ProtectedRoute;
