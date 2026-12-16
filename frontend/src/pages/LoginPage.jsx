import { useState } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageHeader from "./PageHeader";
import PasswordField from "./PasswordField";
import { homeFor } from "../roles";

export default function LoginPage() {
  const { login } = useAuth();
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
      const user = await login(email, password);
      const from = location.state?.from;
      navigate(from || homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Log in"
        lead="Log in to report issues and track your complaints."
      />

      <div className="container page-body">
        <div className="upload-card auth-card">
          <form className="complaint-form" onSubmit={handleSubmit}>
            <div className="form-step">
              <label className="field-label" htmlFor="email">
                Email
              </label>
              <input
                id="email"
                type="email"
                autoComplete="email"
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
              {submitting ? "Logging in..." : "Log in"}
            </button>
          </form>

          <p className="auth-footer">
            Municipal staff? <Link to="/staff/login">Staff log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
