import React from "react";
import {
  BrowserRouter as Router,
  Routes,
  Route,
  Navigate,
} from "react-router-dom";
import { ConfigProvider } from "antd";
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
      <ConfigProvider
        theme={{
          token: {
            // Modern Professional Color Palette
            colorPrimary: "#2563eb",
            colorSuccess: "#16a34a",
            colorWarning: "#f59e0b",
            colorError: "#dc2626",
            colorInfo: "#0ea5e9",

            // Typography
            fontFamily:
              'Inter, -apple-system, BlinkMacSystemFont, "Segoe UI", "Roboto", sans-serif',
            fontSize: 14,
            fontSizeLG: 16,
            fontSizeXL: 18,

            // Spacing and layout
            borderRadius: 8,
            borderRadiusLG: 12,
            borderRadiusSM: 6,
            wireframe: false,

            // Colors
            colorBgContainer: "#ffffff",
            colorBgElevated: "#ffffff",
            colorBgLayout: "#f8fafc",
            colorBorder: "#e2e8f0",
            colorBorderSecondary: "#f1f5f9",
            colorText: "#1e293b",
            colorTextSecondary: "#64748b",
            colorTextTertiary: "#94a3b8",
            colorTextQuaternary: "#cbd5e1",

            // Shadows
            boxShadow:
              "0 1px 3px 0 rgba(0, 0, 0, 0.1), 0 1px 2px 0 rgba(0, 0, 0, 0.06)",
            boxShadowSecondary:
              "0 4px 6px -1px rgba(0, 0, 0, 0.1), 0 2px 4px -1px rgba(0, 0, 0, 0.06)",

            // Layout
            padding: 16,
            paddingLG: 24,
            paddingXL: 32,
            margin: 12,
            marginLG: 16,
            marginXL: 20,

            // Control heights
            controlHeight: 36,
            controlHeightLG: 44,
            controlHeightSM: 28,
          },
          components: {
            Button: {
              borderRadius: 8,
              fontWeight: 500,
              primaryShadow: "0 2px 4px rgba(37, 99, 235, 0.2)",
            },
            Card: {
              borderRadius: 12,
              paddingLG: 24,
              headerBg: "transparent",
            },
            Menu: {
              borderRadius: 8,
              itemBorderRadius: 6,
              itemMarginInline: 4,
              itemPaddingInline: 12,
              itemSelectedBg: "#eff6ff",
              itemSelectedColor: "#2563eb",
              itemActiveBg: "#f1f5f9",
            },
            Layout: {
              siderBg: "#ffffff",
              headerBg: "#ffffff",
              bodyBg: "#f8fafc",
              triggerBg: "#f1f5f9",
            },
            Input: {
              borderRadius: 8,
              paddingInline: 12,
            },
            Select: {
              borderRadius: 8,
            },
            Table: {
              borderRadius: 8,
              headerBg: "#f8fafc",
            },
            Dropdown: {
              borderRadius: 8,
            },
            Modal: {
              borderRadius: 12,
            },
            Drawer: {
              borderRadius: 12,
            },
            Tooltip: {
              borderRadius: 6,
            },
          },
        }}
      >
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
                  <div style={{ padding: "20px" }}>
                    Pending Issues - Coming Soon
                  </div>
                }
              />
              <Route
                path="issues/categories"
                element={
                  <div style={{ padding: "20px" }}>
                    Issue Categories - Coming Soon
                  </div>
                }
              />
              <Route path="citizens" element={<CitizenManagement />} />
              <Route
                path="citizens/verification"
                element={
                  <div style={{ padding: "20px" }}>
                    Verification Requests - Coming Soon
                  </div>
                }
              />
              <Route path="departments" element={<DepartmentManagement />} />
              <Route
                path="departments/officers"
                element={
                  <div style={{ padding: "20px" }}>
                    Officers Management - Coming Soon
                  </div>
                }
              />
              <Route
                path="departments/performance"
                element={
                  <div style={{ padding: "20px" }}>
                    Department Performance - Coming Soon
                  </div>
                }
              />
              <Route
                path="services/*"
                element={
                  <div style={{ padding: "20px" }}>
                    Public Services - Coming Soon
                  </div>
                }
              />
              <Route path="reports" element={<ReportsPage />} />
              <Route
                path="reports/performance"
                element={
                  <div style={{ padding: "20px" }}>
                    Performance Reports - Coming Soon
                  </div>
                }
              />
              <Route
                path="analytics"
                element={
                  <div style={{ padding: "20px" }}>
                    Analytics Dashboard - Coming Soon
                  </div>
                }
              />
              <Route path="users" element={<UserManagement />} />
              <Route path="map" element={<MapPage />} />
              <Route
                path="system/logs"
                element={
                  <div style={{ padding: "20px" }}>
                    Activity Logs - Coming Soon
                  </div>
                }
              />
              <Route
                path="settings"
                element={
                  <div style={{ padding: "20px" }}>
                    System Settings - Coming Soon
                  </div>
                }
              />
            </Route>

            {/* Catch all route */}
            <Route path="*" element={<Navigate to="/dashboard" replace />} />
          </Routes>
        </Router>
      </ConfigProvider>
      <ReactQueryDevtools initialIsOpen={false} />
    </QueryClientProvider>
  );
}

export default App;
