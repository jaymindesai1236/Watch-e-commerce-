import { useState } from "react";
import { useNavigate, Link, useLocation } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function LoginPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const { login } = useAuth();
  const [form, setForm] = useState({ email: "", password: "" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const redirectParam = new URLSearchParams(location.search).get("redirect");
  const safeRedirect =
    redirectParam && redirectParam.startsWith("/") ? redirectParam : null;

  const submitHandler = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/login", form);
      login(data);

      if (safeRedirect) {
        navigate(safeRedirect, { replace: true });
        return;
      }

      if (data.role === "Admin") {
        navigate("/admin/dashboard");
      } else if (data.role === "Seller") {
        navigate("/seller/dashboard");
      } else {
        navigate("/customer/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <div className="auth-page-container">
      <Link to="/" className="btn-clear" style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10 }}>
        ← Back to Home
      </Link>
      
      <div className="auth-card">
        <div className="auth-content">
          <h2>Welcome Back</h2>
          <p>Sign in to your account</p>

          <form onSubmit={submitHandler}>
            {error && <p className="error" style={{ marginBottom: '15px' }}>{error}</p>}
            
            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="email"
                  className="auth-input"
                  placeholder="Enter your email"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Enter your password"
                  value={form.password}
                  onChange={(e) => setForm({ ...form, password: e.target.value })}
                  required
                />
                <span className="password-toggle" onClick={() => setShowPassword(!showPassword)}>
                  {showPassword ? "👁️" : "👁️‍🗨️"}
                </span>
              </div>
            </div>

            <div className="form-extra">
              <label className="remember-me">
                <input type="checkbox" />
                <span>Remember me <span style={{ color: 'red' }}>*</span></span>
              </label>
            </div>

            <button type="submit" className="auth-btn">
              Login
            </button>

            <div className="auth-footer">
              Don't have an account? <Link to="/register">Sign Up</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
