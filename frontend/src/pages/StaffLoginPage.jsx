import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../roles";
import PageHeader from "./PageHeader";
import PasswordField from "./PasswordField";

export default function StaffLoginPage() {
  const { staffLogin } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setSubmitting(true);
    try {
      const user = await staffLogin(email, password);
      navigate(location.state?.from || homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Municipal staff"
        title="Staff log in"
        lead="Sign in to see and update complaints assigned to your department."
      />

      <div className="container page-body">
        <div className="upload-card auth-card">
          <form className="complaint-form" onSubmit={handleSubmit}>
            <div className="form-step">
              <label className="field-label" htmlFor="email">
                Work email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="username"
                required
                className="field-input"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>

            <div className="form-step">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              <PasswordField
                id="password"
                autoComplete="current-password"
                required
                value={password}
                onChange={(e) => setPassword(e.target.value)}
              />
            </div>

            {error && (
              <p className="error-msg" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? "Logging in..." : "Log in as staff"}
            </button>
          </form>

          <p className="auth-footer">
            New staff member?{" "}
            <Link to="/staff/register">Register with an access code</Link>
          </p>
          <p className="auth-footer">
            Citizen? <Link to="/login">Log in here</Link>
          </p>
        </div>
      </div>
    </>
  );
}
