import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { apiFetch } from "../api";
import { useAuth } from "../context/AuthContext";
import { homeFor } from "../roles";
import PageHeader from "./PageHeader";
import PasswordField from "./PasswordField";

const EMPTY = {
  full_name: "",
  email: "",
  department: "",
  invite_code: "",
  password: "",
  confirm: "",
};

export default function StaffRegisterPage() {
  const { registerStaff } = useAuth();
  const navigate = useNavigate();

  const [departments, setDepartments] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    apiFetch("/departments")
      .then(setDepartments)
      .catch(() =>
        setError("Could not load departments. Is the backend running?"),
      );
  }, []);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (!form.department) {
      setError("Choose your department.");
      return;
    }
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
      const user = await registerStaff({
        full_name: form.full_name.trim(),
        email: form.email,
        department: form.department,
        invite_code: form.invite_code,
        password: form.password,
      });
      navigate(homeFor(user.role), { replace: true });
    } catch (err) {
      setError(err.message);
      setSubmitting(false);
    }
  }

  return (
    <>
      <PageHeader
        eyebrow="Municipal staff"
        title="Create a staff account"
        lead="Use the access code from your department head. You will only see complaints assigned to your department."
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
                Work email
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
              <label className="field-label" htmlFor="department">
                Department
              </label>
              <select
                id="department"
                required
                className="field-input"
                value={form.department}
                onChange={update("department")}
              >
                <option value="">Select your department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-step">
              <label className="field-label" htmlFor="invite_code">
                Staff access code
              </label>
              <PasswordField
                id="invite_code"
                autoComplete="off"
                required
                value={form.invite_code}
                onChange={update("invite_code")}
              />
              <span className="hint">
                Issued by your department head or the municipal IT team.
              </span>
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
              {submitting ? "Creating account..." : "Create staff account"}
            </button>
          </form>

          <p className="auth-footer">
            Already registered? <Link to="/staff/login">Staff log in</Link>
          </p>
        </div>
      </div>
    </>
  );
}
