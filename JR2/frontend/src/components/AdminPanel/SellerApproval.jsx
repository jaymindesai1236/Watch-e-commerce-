import { useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";

const links = [
  { to: "/admin/dashboard", label: "Overview" },
  { to: "/admin/users", label: "Users" },
  { to: "/admin/sellers", label: "Seller Approvals", end: true },
];

export default function SellerApproval() {
  const [sellers, setSellers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  const loadSellers = async () => {
    setLoading(true);
    setError("");
    try {
      const { data } = await api.get("/admin/sellers/pending");
      setSellers(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to load pending sellers.");
      setSellers([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadSellers().catch(console.error);
  }, []);

  const approveSeller = async (sellerId) => {
    setMessage("");
    setError("");
    try {
      await api.put(`/admin/sellers/${sellerId}/approve`);
      setMessage("Seller approved successfully.");
      loadSellers().catch(console.error);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to approve seller.");
    }
  };

  const rejectSeller = async (sellerId) => {
    setMessage("");
    setError("");
    try {
      await api.put(`/admin/sellers/${sellerId}/reject`);
      setMessage("Seller rejected successfully.");
      loadSellers().catch(console.error);
    } catch (err) {
      setError(err.response?.data?.message || "Failed to reject seller.");
    }
  };

  return (
    <PanelLayout
      theme="light"
      badge="Admin"
      title="Seller Approvals"
      subtitle="Manage seller verification statuses from one place."
      links={links}
    >
      <section className="panel-section">
        <div className="panel-section-head">
          <h1 className="serif">Pending Seller Requests</h1>
        </div>
        {message && <p className="panel-inline-message">{message}</p>}
        {error && <p className="panel-inline-message panel-inline-error">{error}</p>}
        <div className="panel-list">
          {!loading && !sellers.length ? (
            <div className="panel-empty-state">
              <p>No seller accounts found right now.</p>
            </div>
          ) : (
            sellers.map((seller) => (
              <article key={seller._id} className="panel-list-card">
                <div>
                  <strong>{seller.name}</strong>
                  <span>{seller.email}</span>
                </div>
                <div>
                  <strong>{seller.role}</strong>
                  <span>{new Date(seller.createdAt).toLocaleDateString()}</span>
                </div>
                <div className="panel-action-row">
                  <span className="panel-role-label subtle">{seller.approvalStatus}</span>
                  <button
                    type="button"
                    className="panel-action-btn"
                    onClick={() => approveSeller(seller._id)}
                  >
                    Approve
                  </button>
                  <button
                    type="button"
                    className="panel-action-btn panel-danger-btn"
                    onClick={() => rejectSeller(seller._id)}
                  >
                    Reject
                  </button>
                </div>
              </article>
            ))
          )}
          {loading && <p className="panel-loading-text">Loading seller requests...</p>}
        </div>
      </section>
    </PanelLayout>
  );
}
