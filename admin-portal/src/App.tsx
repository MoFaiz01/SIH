import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { ReactQueryDevtools } from "@tanstack/react-query-devtools";
import LoginPage from "./pages/auth/LoginPage";
import AdminLayout from "./components/layout/AdminLayout";
import CivicDashboard from "./pages/dashboard/CivicDashboard";
import UserManagement from "./pages/users/UserManagement";
import CitizenManagement from "./pages/citizens/CitizenManagement";
import IssueManagement from "./pages/issues/IssueManagement";
import DepartmentManagement from "./pages/departments/DepartmentManagement";
import MapPage from "./pages/map/MapPage";
import ReportsPage from "./pages/reports/ReportsPage";
import authService from "./services/auth";

// Create a client
const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      retry: false,
      refetchOnWindowFocus: false,
    },
  },
});

// Protected Route Component
const ProtectedRoute: React.FC<{ children: React.ReactNode }> = ({
  children,
}) => {
  const isAuthenticated = authService.isAuthenticated();
  const isTokenValid = authService.isTokenValid();

  if (!isAuthenticated || !isTokenValid) {
    return <Navigate to="/login" replace />;
  }

  return <>{children}</>;
};

// Public Route Component (redirects to dashboard if already authenticated)
const PublicRoute: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const isAuthenticated = authService.isAuthenticated();
  const isTokenValid = authService.isTokenValid();

  if (isAuthenticated && isTokenValid) {
    return <Navigate to="/dashboard" replace />;
  }

  return <>{children}</>;
};

function App() {
  return (
    <QueryClientProvider client={queryClient}>
      <Router>
        <Routes>
          {/* Public Routes */}
          <Route
            path="/login"
            element={
              <PublicRoute>
                <LoginPage />
              </PublicRoute>
            }
          />

          {/* Protected Routes */}
          <Route
            path="/"
            element={
              <ProtectedRoute>
                <AdminLayout />
              </ProtectedRoute>
            }
          >
            <Route index element={<Navigate to="/dashboard" replace />} />
            <Route path="dashboard" element={<CivicDashboard />} />
            <Route path="issues" element={<IssueManagement />} />
            <Route
              path="issues/pending"
              element={
                <div className="p-5">
                  Pending Issues - Coming Soon
                </div>
              }
            />
            <Route
              path="issues/categories"
              element={
                <div className="p-5">
                  Issue Categories - Coming Soon
                </div>
              }
            />
            <Route path="citizens" element={<CitizenManagement />} />
            <Route
              path="citizens/verification"
              element={
                <div className="p-5">
                  Verification Requests - Coming Soon
                </div>
              }
            />
            <Route path="departments" element={<DepartmentManagement />} />
            <Route
              path="departments/officers"
              element={
                <div className="p-5">
                  Officers Management - Coming Soon
                </div>
              }
            />
            <Route
              path="departments/performance"
              element={
                <div className="p-5">
                  Department Performance - Coming Soon
                </div>
              }
            />
            <Route
              path="services/*"
              element={
                <div className="p-5">
                  Public Services - Coming Soon
                </div>
              }
            />
            <Route path="reports" element={<ReportsPage />} />
            <Route
              path="reports/performance"
              element={
                <div className="p-5">
                  Performance Reports - Coming Soon
                </div>
              }
            />
            <Route
              path="analytics"
              element={
                <div className="p-5">
                  Analytics Dashboard - Coming Soon
                </div>
              }
            />
            <Route path="users" element={<UserManagement />} />
            <Route path="map" element={<MapPage />} />
            <Route
              path="system/logs"
              element={
                <div className="p-5">
                  Activity Logs - Coming Soon
                </div>
              }
            />
            <Route
              path="settings"
              element={
                <div className="p-5">
                  System Settings - Coming Soon
                </div>
              }
            />
          </Route>

          {/* Catch all route */}
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Router>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
