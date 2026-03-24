import { useState } from "react";
import { Link } from "react-router-dom";
import api from "../api/api";

export default function Footer() {
  const [email, setEmail] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [status, setStatus] = useState("");
  const [error, setError] = useState("");

  const submitNewsletter = async (event) => {
    event.preventDefault();
    setStatus("");
    setError("");
    setSubmitting(true);

    try {
      const { data } = await api.post("/newsletter/subscribe", { email });
      setStatus(data?.message || "Subscribed successfully.");
      setEmail("");
    } catch (err) {
      setError(err.response?.data?.message || "Subscription failed.");
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <footer className="footer-luxury" style={{ borderTop: "none", background: "#f8f9fa" }}>
      <div
        className="footer-newsletter"
        style={{ padding: "80px 0", borderBottom: "1px solid #eee" }}
      >
        <h2 className="serif" style={{ fontSize: "2.5rem", letterSpacing: "2px" }}>
          Timeless Elegance, Delivered
        </h2>
        <p style={{ color: "#888", marginBottom: "30px" }}>
          Subscribe to our newsletter for exclusive offers, new collection announcements, and styling tips.
        </p>
        <form
          className="footer-subscribe-form"
          style={{ maxWidth: "600px", margin: "0 auto", display: "flex", gap: "10px" }}
          onSubmit={submitNewsletter}
        >
          <input
            type="email"
            placeholder="Your email address"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            style={{ flex: 1, padding: "15px 25px", borderRadius: "5px", border: "1px solid #ddd", background: "#fff" }}
            required
          />
          <button
            type="submit"
            disabled={submitting}
            style={{
              padding: "15px 40px",
              background: "#1a1a1a",
              color: "#fff",
              border: "none",
              borderRadius: "5px",
              fontWeight: "600",
              cursor: "pointer",
              opacity: submitting ? 0.75 : 1,
            }}
          >
            {submitting ? "SENDING..." : "SEND"}
          </button>
        </form>
        {(status || error) && (
          <p style={{ marginTop: 16, color: error ? "#b91c1c" : "#166534" }}>
            {error || status}
          </p>
        )}
      </div>

      <div className="footer-grid" style={{ padding: "60px 0", maxWidth: "1200px", margin: "0 auto" }}>
        <div>
          <div className="footer-brand" style={{ fontSize: "1.5rem", fontWeight: "600", marginBottom: "20px" }}>
            <span style={{ marginRight: "8px" }}>◷</span>JR²
            {/* ChronoElite */}
          </div>
          <p style={{ color: "#666", fontSize: "0.9rem", lineHeight: "1.6" }}>
            Crafting timeless pieces for the discerning individual. Where precision meets elegance in every detail.
          </p>
          <div style={{ display: "flex", gap: "15px", marginTop: "20px" }}>
            {["f", "ig", "tw", "yt"].map((icon) => (
              <div
                key={icon}
                style={{
                  width: "32px",
                  height: "32px",
                  borderRadius: "50%",
                  border: "1px solid #ddd",
                  display: "grid",
                  placeItems: "center",
                  fontSize: "0.8rem",
                  color: "#666",
                  cursor: "pointer",
                }}
              >
                {icon}
              </div>
            ))}
          </div>
        </div>

        <div>
          <h4 style={{ fontSize: "1.1rem", marginBottom: "20px" }}>Navigation</h4>
          <Link to="/#home" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Home
          </Link>
          <Link to="/watches?filter=all" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Collections
          </Link>
          <Link to="/contact" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Contact
          </Link>
          <Link to="/#story" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Our Story
          </Link>
        </div>

        <div>
          <h4 style={{ fontSize: "1.1rem", marginBottom: "20px" }}>Shop</h4>
          <Link to="/watches?filter=men" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Men
          </Link>
          <Link to="/watches?filter=women" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Women
          </Link>
          <Link to="/watches?filter=all&q=luxury" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Accessories
          </Link>
          <Link to="/watches?filter=all&q=gift" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Gift Cards
          </Link>
        </div>

        <div>
          <h4 style={{ fontSize: "1.1rem", marginBottom: "20px" }}>Support</h4>
          <Link to="/contact" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Contact Us
          </Link>
          <Link to="/contact" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Shipping & Returns
          </Link>
          <Link to="/contact" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            Warranty
          </Link>
          <Link to="/contact" style={{ display: "block", marginBottom: "12px", color: "#666" }}>
            FAQ
          </Link>
        </div>
      </div>

      <div
        className="footer-bottom"
        style={{ textAlign: "center", padding: "20px 0", borderTop: "1px solid #eee", color: "#888", fontSize: "0.85rem" }}
      >
        © 2026 JR². All rights reserved. | Terms & Conditions | Privacy Policy
      </div>
    </footer>
  );
}
