import { useEffect, useState } from "react";
import { apiFetch } from "../api";
import AdminLayout from "./AdminLayout";

const EMPTY = { full_name: "", email: "", password: "", department: "" };

export default function StaffPage() {
  const [departments, setDepartments] = useState([]);
  const [staff, setStaff] = useState([]);
  const [form, setForm] = useState(EMPTY);
  const [error, setError] = useState("");
  const [message, setMessage] = useState("");
  const [saving, setSaving] = useState(false);

  async function loadStaff() {
    try {
      setStaff(await apiFetch("/admin/staff"));
    } catch (err) {
      setError(err.message);
    }
  }

  useEffect(() => {
    apiFetch("/departments")
      .then(setDepartments)
      .catch((err) => setError(err.message));
    loadStaff();
  }, []);

  const update = (field) => (e) =>
    setForm((prev) => ({ ...prev, [field]: e.target.value }));

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!form.department) {
      setError("Choose a department.");
      return;
    }

    setSaving(true);
    const name = form.full_name.trim();
    try {
      await apiFetch("/admin/staff", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ ...form, full_name: name }),
      });
      setMessage(`Account created for ${name}.`);
      setForm(EMPTY);
      loadStaff();
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <AdminLayout eyebrow="Admin" title="Department staff">
      <div className="upload-card stack">
        <h2>Create a department account</h2>
        <p className="muted">
          Staff sign in with these details and see only complaints assigned to
          their department. They cannot delete reports.
        </p>

        <form className="complaint-form" onSubmit={handleSubmit}>
          <div className="form-grid">
            <div className="form-step">
              <label className="field-label" htmlFor="full_name">
                Full name
              </label>
              <input
                id="full_name"
                className="field-input"
                required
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
                className="field-input"
                required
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
                className="field-input"
                required
                value={form.department}
                onChange={update("department")}
              >
                <option value="">Select a department</option>
                {departments.map((d) => (
                  <option key={d} value={d}>
                    {d}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-step">
              <label className="field-label" htmlFor="password">
                Temporary password
              </label>
              <input
                id="password"
                type="password"
                className="field-input"
                required
                minLength={8}
                value={form.password}
                onChange={update("password")}
              />
              <span className="hint">At least 8 characters.</span>
            </div>
          </div>

          {error && (
            <p className="error-msg" role="alert">
              {error}
            </p>
          )}
          {message && <p className="result">{message}</p>}

          <button type="submit" disabled={saving}>
            {saving ? "Creating..." : "Create account"}
          </button>
        </form>
      </div>

      <div className="table-wrap">
        <table className="grievance-table">
          <thead>
            <tr>
              <th>Name</th>
              <th>Email</th>
              <th>Department</th>
            </tr>
          </thead>
          <tbody>
            {staff.length === 0 && (
              <tr>
                <td colSpan={3} className="muted">
                  No department accounts yet.
                </td>
              </tr>
            )}
            {staff.map((s) => (
              <tr key={s.id}>
                <td>{s.full_name}</td>
                <td>{s.email}</td>
                <td>{s.department}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </AdminLayout>
  );
}
