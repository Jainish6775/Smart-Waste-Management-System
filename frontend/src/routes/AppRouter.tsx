import { BrowserRouter, Routes, Route } from 'react-router-dom';
import PublicLayout from '../layouts/PublicLayout';
import CitizenLayout from '../layouts/CitizenLayout';
import AdminLayout from '../layouts/AdminLayout';
import DriverLayout from '../layouts/DriverLayout';
import ProtectedRoute from '../components/common/ProtectedRoute';

// Public Pages
import LandingPage from '../pages/public/LandingPage';
import LoginPage from '../pages/public/LoginPage';
import RegisterPage from '../pages/public/RegisterPage';

// Citizen Pages
import CitizenDashboard from '../pages/citizen/CitizenDashboard';
import ReportWaste from '../pages/citizen/ReportWaste';
import MyReports from '../pages/citizen/MyReports';
import ReportDetail from '../pages/citizen/ReportDetail';
import CitizenMap from '../pages/citizen/CitizenMap';
import Notifications from '../pages/citizen/Notifications';
import CitizenProfile from '../pages/citizen/CitizenProfile';

// Admin/Officer Pages
import AdminDashboard from '../pages/admin/AdminDashboard';
import AdminMap from '../pages/admin/AdminMap';
import Complaints from '../pages/admin/Complaints';
import AdminComplaintDetail from '../pages/admin/ComplaintDetail';
import Hotspots from '../pages/admin/Hotspots';
import Vehicles from '../pages/admin/Vehicles';
import RoutesPage from '../pages/admin/Routes';
import Analytics from '../pages/admin/Analytics';
import Users from '../pages/admin/Users';
import Settings from '../pages/admin/Settings';

// Driver Pages
import DriverDashboard from '../pages/driver/DriverDashboard';
import DriverRoute from '../pages/driver/DriverRoute';
import DriverStops from '../pages/driver/DriverStops';
import IncidentDetail from '../pages/driver/IncidentDetail';
import DriverHistory from '../pages/driver/DriverHistory';
import DriverProfile from '../pages/driver/DriverProfile';
import DriverNotifications from '../pages/driver/DriverNotifications';

export default function AppRouter() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Public Routes */}
        <Route element={<PublicLayout />}>
          <Route path="/" element={<LandingPage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
        </Route>

        {/* Citizen Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['CITIZEN']}>
              <CitizenLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/citizen/dashboard" element={<CitizenDashboard />} />
          <Route path="/citizen/report" element={<ReportWaste />} />
          <Route path="/citizen/reports" element={<MyReports />} />
          <Route path="/citizen/report/:id" element={<ReportDetail />} />
          <Route path="/citizen/reports/:id" element={<ReportDetail />} />
          <Route path="/citizen/map" element={<CitizenMap />} />
          <Route path="/citizen/notifications" element={<Notifications />} />
          <Route path="/citizen/profile" element={<CitizenProfile />} />
        </Route>

        {/* Admin Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['ADMIN']}>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/admin/dashboard" element={<AdminDashboard />} />
          <Route path="/admin/map" element={<AdminMap />} />
          <Route path="/admin/complaints" element={<Complaints />} />
          <Route path="/admin/complaints/:id" element={<AdminComplaintDetail />} />
          <Route path="/admin/hotspots" element={<Hotspots />} />
          <Route path="/admin/vehicles" element={<Vehicles />} />
          <Route path="/admin/routes" element={<RoutesPage />} />
          <Route path="/admin/analytics" element={<Analytics />} />
          <Route path="/admin/users" element={<Users />} />
          <Route path="/admin/settings" element={<Settings />} />
        </Route>

        {/* Driver Routes */}
        <Route
          element={
            <ProtectedRoute allowedRoles={['DRIVER']}>
              <DriverLayout />
            </ProtectedRoute>
          }
        >
          <Route path="/driver/dashboard" element={<DriverDashboard />} />
          <Route path="/driver/route" element={<DriverRoute />} />
          <Route path="/driver/stops" element={<DriverStops />} />
          <Route path="/driver/incident/:id" element={<IncidentDetail />} />
          <Route path="/driver/notifications" element={<DriverNotifications />} />
          <Route path="/driver/history" element={<DriverHistory />} />
          <Route path="/driver/profile" element={<DriverProfile />} />
        </Route>
      </Routes>
    </BrowserRouter>
  );
}
