import { Routes, Route } from "react-router-dom";
import { useEffect, lazy, Suspense } from "react";
import { useSystemTheme } from "./hooks/useSystemTheme";
import ProtectedRoute from "./components/auth/ProtectedRoute";
import AuthenticatedLayout from "./components/layout/AuthenticatedLayout";
import AppLoader from "./components/ui/AppLoader";

// Lazy-loaded pages
const Landing = lazy(() => import("./pages/Landing"));
const Register = lazy(() => import("./pages/Register"));
const Login = lazy(() => import("./pages/Login"));
const DashBoard = lazy(() => import("./pages/DashBoard"));
const Levels = lazy(() => import("./pages/Levels"));
const Profile = lazy(() => import("./pages/Profile"));
const Semester = lazy(() => import("./pages/Semester"));
const Course = lazy(() => import("./pages/Course"));
const Admin = lazy(() => import("./pages/Admin"));
const ChangePassword = lazy(() => import("./pages/ChangePassword"));
const PdfExtract = lazy(() => import("./pages/PdfExtract"));

function PageLoader({ children }) {
  return <Suspense fallback={<AppLoader />}>{children}</Suspense>;
}

function App() {
  const isDark = useSystemTheme();

  useEffect(() => {
    const root = document.documentElement;

    if (isDark) {
      root.classList.add("dark");
    } else {
      root.classList.remove("dark");
    }
  }, [isDark]);

  return (
    <Routes>
      {/* Public Routes */}
      <Route
        path="/"
        element={<PageLoader><Landing /></PageLoader>}
      />
      <Route
        path="/register"
        element={<PageLoader><Register /></PageLoader>}
      />
      <Route
        path="/login"
        element={<PageLoader><Login /></PageLoader>}
      />

      {/* Protected Application */}
      <Route
        element={
          <ProtectedRoute>
            <AuthenticatedLayout />
          </ProtectedRoute>
        }
      >
        <Route path="/dashboard" element={<PageLoader><DashBoard /></PageLoader>} />
        <Route path="/levels" element={<PageLoader><Levels /></PageLoader>} />
        <Route path="/semester" element={<PageLoader><Semester /></PageLoader>} />
        <Route path="/courses" element={<PageLoader><Course /></PageLoader>} />
        <Route path="/admin" element={<PageLoader><Admin /></PageLoader>} />
        <Route path="/profile" element={<PageLoader><Profile /></PageLoader>} />
        <Route path="/change-password" element={<PageLoader><ChangePassword /></PageLoader>} />
        <Route path="/pdf-extract" element={<PageLoader><PdfExtract /></PageLoader>} />
      </Route>
    </Routes>
  );
}

export default App;