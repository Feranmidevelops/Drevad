import { Navigate } from 'react-router-dom';
import { useAuth } from '../../context/AuthContext';

// Lands each admin role on a page it can actually access: sales_admin and
// super_admin manage products day-to-day, finance_admin can't touch products
// so they land on analytics instead.
export default function AdminIndex() {
  const { user } = useAuth();
  return <Navigate to={user?.role === 'finance_admin' ? 'analytics' : 'products'} replace />;
}
