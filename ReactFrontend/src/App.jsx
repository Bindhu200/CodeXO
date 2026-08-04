import React, { Suspense, lazy } from "react";
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import "./components/Spinner/Spinner.css";

const Landing = lazy(() => import("./pages/Landing/Landing"));
const Login = lazy(() => import("./pages/Login/Login"));
const Register = lazy(() => import("./pages/Register/Register"));
const Dashboard = lazy(() => import("./pages/Dashboard/Dashboard"));
const AdminDashboard = lazy(() => import("./pages/AdminDashboard/AdminDashboard"));
const ProblemWorkspace = lazy(() => import("./pages/ProblemWorkspace/ProblemWorkspace"));
const ContestWorkspace = lazy(() => import("./pages/ContestWorkspace/ContestWorkspace"));
const ContestLobby = lazy(() => import("./pages/ContestLobby/ContestLobby"));

function LoadingSpinner() {
  return (
    <div className="codexo-global-loader">
      <div className="codexo-spinner-ring"></div>
      <p>Loading CodeXO Workspace...</p>
    </div>
  );
}

function ProtectedRoute({ children, adminOnly = false }) {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (adminOnly && user?.role !== "ADMIN") {
    return <Navigate to="/dashboard" replace />;
  }

  return children;
}

function RootRoute() {
  const { isAuthenticated, user } = useAuth();

  if (!isAuthenticated) {
    return <Landing />;
  }

  return user?.role === "ADMIN" ? (
    <Navigate to="/admin" replace />
  ) : (
    <Navigate to="/dashboard" replace />
  );
}

function AppRoutes() {
  return (
    <Suspense fallback={<LoadingSpinner />}>
      <Routes>
        <Route path="/" element={<RootRoute />} />
        <Route path="/landing" element={<Landing />} />

        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />

        <Route
          path="/dashboard"
          element={
            <ProtectedRoute>
              <Dashboard />
            </ProtectedRoute>
          }
        />

        {/* Practice Workspace */}
        <Route
          path="/problem/:id"
          element={
            <ProtectedRoute>
              <ProblemWorkspace />
            </ProtectedRoute>
          }
        />
        <Route
          path="/workspace/:id"
          element={
            <ProtectedRoute>
              <ProblemWorkspace />
            </ProtectedRoute>
          }
        />

        {/* Contest Routes */}
        <Route
          path="/contest/:id/lobby"
          element={
            <ProtectedRoute>
              <ContestLobby />
            </ProtectedRoute>
          }
        />
        <Route
          path="/contest/:id/workspace"
          element={
            <ProtectedRoute>
              <ContestWorkspace />
            </ProtectedRoute>
          }
        />

        {/* Admin Control Panel */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute adminOnly={true}>
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        <Route path="*" element={<Navigate to="/" replace />} />
      </Routes>
    </Suspense>
  );
}

function App() {
  return (
    <Router>
      <AuthProvider>
        <AppRoutes />
      </AuthProvider>
    </Router>
  );
}

export default App;
