import { NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

export default function PanelLayout({
  theme = "light",
  badge = "Panel",
  title,
  subtitle,
  links,
  children,
}) {
  const { user, logout } = useAuth();

  return (
    <div className={`panel-shell ${theme === "dark" ? "panel-shell-dark" : ""}`}>
      <aside className="panel-sidebar">
        <div className="panel-brand">
          <span className="panel-brand-badge serif">{badge}</span>
          <h2 className="serif">{title}</h2>
          <p>{subtitle}</p>
        </div>

        <nav className="panel-nav">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                isActive ? "panel-nav-link is-active" : "panel-nav-link"
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="panel-user-card">
          <div className="panel-user-avatar">
            {user?.name?.[0]?.toUpperCase() || "U"}
          </div>
          <div>
            <strong>{user?.name}</strong>
            <span>{user?.email}</span>
          </div>
        </div>

        <button type="button" className="panel-logout-btn" onClick={logout}>
          Logout
        </button>
      </aside>

      <main className="panel-main">{children}</main>
    </div>
  );
}
