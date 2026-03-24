import { Link, NavLink } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { useCart } from "../context/CartContext";
import WatchSymbol from "./WatchSymbol";

function CartIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="nav-icon"
      {...props}
    >
      <path d="M6 6h15l-1.5 8.5a2 2 0 0 1-2 1.5H8.2a2 2 0 0 1-2-1.6L4.6 4.5H2.5" />
      <path d="M9 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
      <path d="M18 20a1 1 0 1 0 0-2 1 1 0 0 0 0 2Z" />
    </svg>
  );
}

function UserIcon(props) {
  return (
    <svg
      viewBox="0 0 24 24"
      width="18"
      height="18"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.8"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      className="nav-icon"
      {...props}
    >
      <path d="M20 21a8 8 0 0 0-16 0" />
      <path d="M12 13a4 4 0 1 0 0-8 4 4 0 0 0 0 8Z" />
    </svg>
  );
}

export default function Navbar() {
  const { user, logout } = useAuth();
  const { totals } = useCart();

  const getNavLinkClass = ({ isActive }) => (isActive ? "nav-link is-active" : "nav-link");
  const dashboardLink =
    user?.role === "Admin"
      ? "/admin/dashboard"
      : user?.role === "Seller"
      ? "/seller/dashboard"
      : "/customer/dashboard";

  return (
    <header className="nav-shell">
      <div className="nav-pill">
        <Link to="/" className="nav-brand">
          <span className="nav-brand-mark">
            <WatchSymbol />
          </span>
          <span>JR<sup>2</sup></span>
        </Link>
        <nav className="nav-links">
          <NavLink to="/" end className={getNavLinkClass}>
            Home
          </NavLink>
          <NavLink to="/watches?filter=all" className={getNavLinkClass}>
            Collections
          </NavLink>
          <NavLink to="/contact" className={getNavLinkClass}>
            Contact
          </NavLink>
          {user && (
            <NavLink to="/orders" className={getNavLinkClass}>
              My Orders
            </NavLink>
          )}
        </nav>

        <div className="nav-actions">
          <Link to="/cart" className="nav-action-link nav-action-icon" style={{ position: 'relative' }}>
            <CartIcon />
            <span className="serif" style={{ fontWeight: '500' }}>Cart</span>
            {totals.items > 0 && (
              <span style={{
                position: 'absolute',
                top: '-8px',
                right: '-10px',
                background: '#1a1a1a',
                color: '#fff',
                fontSize: '0.65rem',
                padding: '2px 6px',
                borderRadius: '10px',
                fontWeight: '700'
              }}>
                {totals.items}
              </span>
            )}
          </Link>
          
          {user ? (
            <div style={{ display: 'flex', gap: '20px', alignItems: 'center', marginLeft: '10px' }}>
              <Link to={dashboardLink} className="nav-action-link nav-action-icon">
                <div style={{ 
                  width: '32px', 
                  height: '32px', 
                  borderRadius: '50%', 
                  background: 'linear-gradient(135deg, #d4af37, #f9f295, #b8860b)', 
                  display: 'grid', 
                  placeItems: 'center',
                  color: '#fff',
                  fontWeight: 'bold',
                  fontSize: '0.8rem',
                  boxShadow: '0 4px 10px rgba(0,0,0,0.1)'
                }}>
                  {user.name[0].toUpperCase()}
                </div>
                <span className="serif" style={{ fontWeight: '500' }}>Account</span>
              </Link>
              <button 
                type="button" 
                className="nav-logout serif" 
                onClick={logout}
                style={{
                  padding: '6px 16px',
                  borderRadius: '20px',
                  border: '1px solid #ddd',
                  fontSize: '0.85rem',
                  transition: '0.3s'
                }}
                onMouseOver={(e) => { e.currentTarget.style.background = '#f5f5f5'; e.currentTarget.style.borderColor = '#999'; }}
                onMouseOut={(e) => { e.currentTarget.style.background = 'transparent'; e.currentTarget.style.borderColor = '#ddd'; }}
              >
                Logout
              </button>
            </div>
          ) : (
            <Link to="/login" className="nav-action-link nav-action-icon btn" style={{ padding: '8px 24px', color: '#fff' }}>
              <span className="serif">Sign In</span>
            </Link>
          )}
        </div>
      </div>
    </header>
  );
}


