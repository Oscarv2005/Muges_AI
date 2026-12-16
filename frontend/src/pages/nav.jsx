import { useState } from "react";
import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function Nav() {
  const { user, logout } = useAuth();
  const navigate = useNavigate();
  const [open, setOpen] = useState(false);
  const close = () => setOpen(false);
  const role = user?.role;

  const links = [
    { to: "/", label: "Home", end: true },
    ...(role === "citizen" ? [{ to: "/report", label: "Report" }] : []),
    ...(role === "department"
      ? [{ to: "/department", label: "My department" }]
      : []),
    ...(role === "admin" ? [{ to: "/admin", label: "Admin" }] : []),
    { to: "/support", label: "Support" },
  ];

  function handleLogout() {
    logout();
    close();
    navigate("/");
  }

  return (
    <header className="navbar">
      <Link to="/" className="brand" onClick={close}>
        <span className="brand-mark">M</span>
        <span className="brand-name">
          Muges<span>AI</span>
        </span>
      </Link>

      <button
        type="button"
        className="nav-toggle"
        aria-label="Toggle navigation"
        aria-expanded={open}
        onClick={() => setOpen((o) => !o)}
      >
        <span />
        <span />
        <span />
      </button>

      <nav className={`navlink ${open ? "nav-open" : ""}`}>
        <ul>
          {links.map((link) => (
            <li key={link.to}>
              <NavLink to={link.to} end={link.end} onClick={close}>
                {link.label}
              </NavLink>
            </li>
          ))}
        </ul>

        {user ? (
          <div className="nav-user">
            <span className="muted">{user.full_name}</span>
            <button
              type="button"
              className="btn-outline btn-sm"
              onClick={handleLogout}
            >
              Log out
            </button>
          </div>
        ) : (
          <div className="nav-user">
            <Link
              to="/login"
              className="btn btn-outline btn-sm"
              onClick={close}
            >
              Log in
            </Link>
            <Link
              to="/register"
              className="btn btn-primary btn-sm"
              onClick={close}
            >
              Register
            </Link>
          </div>
        )}
      </nav>
    </header>
  );
}
