import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function AdminLayout({ eyebrow, title, children }) {
  const { user, logout } = useAuth();
  const isAdmin = user?.role === "admin";

  const links = isAdmin
    ? [
        { to: "/admin", label: "Reports", end: true },
        { to: "/admin/staff", label: "Department staff" },
      ]
    : [{ to: "/department", label: "My complaints", end: true }];

  return (
    <div className="admin-shell">
      <aside className="sidebar">
        <Link to="/" className="sidebar-brand">
          MugesAI
        </Link>

        <nav className="sidebar-nav" aria-label="Staff">
          {links.map((l) => (
            <NavLink key={l.to} to={l.to} end={l.end}>
              {l.label}
            </NavLink>
          ))}
          <Link to="/">View public site</Link>
        </nav>

        <div className="sidebar-user">
          <span>{user?.full_name}</span>
          <span className="muted">
            {isAdmin ? "Administrator" : user?.department}
          </span>
          <button type="button" className="btn-ghost-dark" onClick={logout}>
            Log out
          </button>
        </div>
      </aside>

      <section className="admin-main">
        <header className="admin-topbar">
          <p className="eyebrow-dark">{eyebrow}</p>
          <h1>{title}</h1>
        </header>
        {children}
      </section>
    </div>
  );
}
