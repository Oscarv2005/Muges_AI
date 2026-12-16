import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import PageHeader from "./PageHeader";
import PasswordField from "./PasswordField";

export default function RegisterPage() {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    full_name: "",
    email: "",
    password: "",
    confirm: "",
  });
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (form.password.length < 8) {
      setError("Password must be at least 8 characters.");
      return;
    }
    if (form.password !== form.confirm) {
      setError("The passwords do not match.");
      return;
    }

    setSubmitting(true);
    try {
      await register({
        full_name: form.full_name.trim(),
        email: form.email,
        password: form.password,
      });
      navigate("/report", { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Account"
        title="Create an account"
        lead="Register to report civic problems and keep track of your complaints."
      />

      <div className="container page-body">
        <div className="upload-card auth-card">
          <form className="complaint-form" onSubmit={handleSubmit}>
            <div className="form-step">
              <label className="field-label" htmlFor="full_name">
                Full name
              </label>
              <input
                id="full_name"
                autoComplete="name"
                required
                className="field-input"
                value={form.full_name}
                onChange={update("full_name")}
              />
            </div>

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
                value={form.email}
                onChange={update("email")}
              />
            </div>

            <div className="form-step">
              <label className="field-label" htmlFor="password">
                Password
              </label>
              <PasswordField
                id="password"
                autoComplete="new-password"
                required
                value={form.password}
                onChange={update("password")}
              />
              <span className="hint">At least 8 characters.</span>
            </div>

            <div className="form-step">
              <label className="field-label" htmlFor="confirm">
                Confirm password
              </label>
              <PasswordField
                id="confirm"
                autoComplete="new-password"
                required
                value={form.confirm}
                onChange={update("confirm")}
              />
            </div>

            {error && (
              <p className="error-msg" role="alert">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting}>
              {submitting ? "Creating account..." : "Create account"}
            </button>
          </form>

          <p className="auth-footer">
            Already registered? <Link to="/login">Log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
