import { Routes, Route, Navigate, useLocation } from "react-router-dom";
import Nav from "./pages/nav";
import Footer from "./pages/footer";
import ProtectedRoute from "./pages/ProtectedRoute";
import HomePage from "./pages/HomePage";
import LoginPage from "./pages/LoginPage";
import RegisterPage from "./pages/RegisterPage";
import StaffLoginPage from "./pages/StaffLoginPage";
import StaffRegisterPage from "./pages/StaffRegisterPage";
import ReportPage from "./pages/ReportPage";
import AdminPage from "./pages/AdminPage";
import StaffPage from "./pages/StaffPage";
import DepartmentPage from "./pages/DepartmentPage";
import SupportPage from "./pages/SupportPage";

function NotFound() {
  return (
    <section className="section">
      <div className="container empty-state">
        <h3>Page not found</h3>
        <p>The page you are looking for does not exist.</p>
      </div>
    </section>
  );
}

export default function App() {
  const { pathname } = useLocation();
  const staffArea =
    pathname.startsWith("/admin") || pathname.startsWith("/department");

  return (
    <>
      {!staffArea && <Nav />}
      <main className="page">
        <Routes>
          <Route path="/" element={<HomePage />} />
          <Route path="/login" element={<LoginPage />} />
          <Route path="/register" element={<RegisterPage />} />
          <Route path="/staff/login" element={<StaffLoginPage />} />
          <Route path="/staff/register" element={<StaffRegisterPage />} />
          <Route
            path="/report"
            element={
              <ProtectedRoute roles={["citizen"]}>
                <ReportPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin"
            element={
              <ProtectedRoute roles={["admin"]}>
                <AdminPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/admin/staff"
            element={
              <ProtectedRoute roles={["admin"]}>
                <StaffPage />
              </ProtectedRoute>
            }
          />
          <Route
            path="/department"
            element={
              <ProtectedRoute roles={["department"]}>
                <DepartmentPage />
              </ProtectedRoute>
            }
          />
          <Route path="/analysis" element={<Navigate to="/admin" replace />} />
          <Route path="/support" element={<SupportPage />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </main>
      {!staffArea && <Footer />}
    </>
  );
}
