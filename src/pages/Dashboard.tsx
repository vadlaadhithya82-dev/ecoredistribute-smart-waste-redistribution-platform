import { Routes, Route, Navigate } from 'react-router-dom';
import { useAuth } from '../App';
import { UserRole } from '../types';
import DonorDashboard from './DonorDashboard';
import NGODashboard from './NGODashboard';
import DriverDashboard from './DriverDashboard';
import AdminDashboard from './AdminDashboard';
import DonatePage from './DonatePage';
import AnalyticsPage from './AnalyticsPage';
import Settings from './Settings';
import HistoryPage from './HistoryPage';
import SubscriptionPage from './SubscriptionPage';

export default function Dashboard() {
  const { user } = useAuth();

  if (!user) return null;

  const ProtectedRoute = ({ children, allowedRoles }: { children: React.ReactNode, allowedRoles: UserRole[] }) => {
    if (!allowedRoles.includes(user.role)) return <Navigate to="/dashboard" />;
    return <>{children}</>;
  };

  return (
    <Routes>
      <Route index element={
        user.role === 'donor' ? <DonorDashboard /> :
        user.role === 'ngo' ? <NGODashboard /> :
        user.role === 'driver' ? <DriverDashboard /> :
        <AdminDashboard />
      } />
      <Route path="donor" element={<ProtectedRoute allowedRoles={['donor']}><DonorDashboard /></ProtectedRoute>} />
      <Route path="ngo" element={<ProtectedRoute allowedRoles={['ngo', 'admin']}><NGODashboard /></ProtectedRoute>} />
      <Route path="driver" element={<ProtectedRoute allowedRoles={['driver', 'admin']}><DriverDashboard /></ProtectedRoute>} />
      <Route path="admin/users" element={<ProtectedRoute allowedRoles={['admin']}><AdminDashboard /></ProtectedRoute>} />
      <Route path="donate" element={<ProtectedRoute allowedRoles={['donor']}><DonatePage /></ProtectedRoute>} />
      <Route path="subscriptions" element={<SubscriptionPage />} />
      <Route path="analytics" element={<AnalyticsPage />} />
      <Route path="history" element={<HistoryPage />} />
      <Route path="settings" element={<Settings />} />
      {/* Add more routes as needed */}
    </Routes>
  );
}


