import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import api from "../api/api";
import { useAuth } from "../context/AuthContext";

export default function RegisterPage() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "Customer" });
  const [error, setError] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const submitHandler = async (event) => {
    event.preventDefault();
    try {
      const { data } = await api.post("/auth/register", form);
      
      if (data.role === "Seller") {
        alert("Registration successful! Your seller account is pending admin approval.");
        navigate("/login");
      } else {
        login(data);
        navigate("/customer/dashboard");
      }
    } catch (err) {
      setError(err.response?.data?.message || "Registration failed");
    }
  };

  return (
    <div className="auth-page-container">
      <Link to="/login" className="btn-clear" style={{ position: 'absolute', top: '20px', left: '20px', zIndex: 10 }}>
        ← Back to Login
      </Link>

      <div className="auth-card">
        <div className="auth-content">
          <div className="auth-card-blur" />
          <h2>Create account</h2>
          <p>Simple signup to get you started — light & clean.</p>

          <form onSubmit={submitHandler}>
            {error && <p className="error" style={{ marginBottom: '15px' }}>{error}</p>}
            
            <div className="form-group">
              <label className="form-label">Full name</label>
              <div className="input-wrapper">
                <span className="input-icon">👤</span>
                <input
                  type="text"
                  className="auth-input"
                  placeholder="Your full name"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
              <label className="form-label">Email</label>
              <div className="input-wrapper">
                <span className="input-icon">✉️</span>
                <input
                  type="email"
                  className="auth-input"
                  placeholder="you@example.com"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                  required
                />
              </div>
            </div>

            <div className="form-group">
                <label className="form-label">Register As</label>
                <div style={{ position: 'relative' }}>
                  <span style={{ position: 'absolute', left: '15px', top: '50%', transform: 'translateY(-50%)', zIndex: 1 }}>🎭</span>
                  <select 
                    style={{
                        width: '100%',
                        padding: '12px 15px',
                        paddingLeft: '45px',
                        borderRadius: '12px',
                        border: '1.5px solid #eee',
                        outline: 'none',
                        fontSize: '1rem',
                        transition: '0.3s',
                        background: '#fff',
                        cursor: 'pointer'
                    }}
                    value={form.role}
                    onChange={(e) => setForm({ ...form, role: e.target.value })}
                  >
                    <option value="Customer">Customer</option>
                    <option value="Seller">Seller</option>
                  </select>
                </div>
            </div>

            <div className="form-group">
              <label className="form-label">Password</label>
              <div className="input-wrapper">
                <span className="input-icon">🔒</span>
                <input
                  type={showPassword ? "text" : "password"}
                  className="auth-input"
                  placeholder="Create a password"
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
                <span>Remember me</span>
              </label>
            </div>

            <button type="submit" className="auth-btn">
              Sign up
            </button>

            <div className="auth-footer">
              Already have an account? <Link to="/login">Login</Link>
            </div>
          </form>
        </div>
      </div>
    </div>
  );
}
