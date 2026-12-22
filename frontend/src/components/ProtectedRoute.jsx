import { Navigate } from 'react-router-dom';
import { useSelector } from 'react-redux';

// Protège une page : il faut être connecté, et éventuellement avoir le bon rôle
export default function ProtectedRoute({ children, roles }) {
  const user = useSelector((state) => state.auth.user); // lecture du store Redux

  if (!user) {
    return <Navigate to="/login" replace />;
  }
  if (roles && !roles.includes(user.role)) {
    return <Navigate to="/" replace />;
  }
  return children;
}
