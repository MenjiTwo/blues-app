import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { ThemeProvider } from "./context/ThemeContext";
import Login from "./pages/Login";
import Register from "./pages/Register";
import AgencyDashboard from "./pages/agency/Dashboard";
import TesdaDashboard from "./pages/tesda/Dashboard";
import Analytics from "./pages/Analytics";
import Jobs from "./pages/Jobs";
import Users from "./pages/Users";
import Certificates from "./pages/Certificates";
import Layout from "./components/Layout";

const ProtectedRoute = ({ children, roles }) => {
  const { user, loading } = useAuth();
  if (loading) {
    return (
      <div
        style={{
          display: "flex",
          alignItems: "center",
          justifyContent: "center",
          minHeight: "100vh",
        }}
      >
        <div className="spinner" />
      </div>
    );
  }
  if (!user) return <Navigate to="/login" />;
  if (roles && !roles.includes(user.role)) return <Navigate to="/login" />;
  return children;
};

function App() {
  return (
    <ThemeProvider>
      <AuthProvider>
        <BrowserRouter>
          <Routes>
            <Route path="/login" element={<Login />} />
            <Route path="/register" element={<Register />} />

            {/* Dashboard routes based on role */}
            <Route
              path="/dashboard"
              element={
                <ProtectedRoute roles={["agency", "tesda"]}>
                  <DashboardRouter />
                </ProtectedRoute>
              }
            />

            {/* Analytics Page */}
            <Route
              path="/analytics"
              element={
                <ProtectedRoute roles={["agency", "tesda"]}>
                  <Analytics />
                </ProtectedRoute>
              }
            />

            {/* Jobs Page */}
            <Route
              path="/jobs"
              element={
                <ProtectedRoute roles={["agency"]}>
                  <Jobs />
                </ProtectedRoute>
              }
            />

            {/* Users Page */}
            <Route
              path="/users"
              element={
                <ProtectedRoute roles={["agency", "tesda"]}>
                  <Users />
                </ProtectedRoute>
              }
            />

            {/* Certificates Page - TESDA only */}
            <Route
              path="/certificates"
              element={
                <ProtectedRoute roles={["tesda"]}>
                  <Certificates />
                </ProtectedRoute>
              }
            />

            {/* Legacy routes for backward compatibility */}
            <Route
              path="/agency"
              element={
                <ProtectedRoute roles={["agency"]}>
                  <AgencyDashboard />
                </ProtectedRoute>
              }
            />
            <Route
              path="/tesda"
              element={
                <ProtectedRoute roles={["tesda"]}>
                  <TesdaDashboard />
                </ProtectedRoute>
              }
            />

            <Route path="/" element={<Navigate to="/login" />} />
          </Routes>
        </BrowserRouter>
      </AuthProvider>
    </ThemeProvider>
  );
}

// Helper component to route to correct dashboard based on role
function DashboardRouter() {
  const { user } = useAuth();
  if (user?.role === "agency") return <AgencyDashboard />;
  if (user?.role === "tesda") return <TesdaDashboard />;
  return <Navigate to="/login" />;
}

export default App;
