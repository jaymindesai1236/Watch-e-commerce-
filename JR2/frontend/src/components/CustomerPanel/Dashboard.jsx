import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";
import { resolveMediaUrl } from "../../utils/media";

const links = [
  { to: "/customer/dashboard", label: "Dashboard", end: true },
  { to: "/customer/cart", label: "Cart" },
  { to: "/customer/orders", label: "Track Orders" },
];

export default function Dashboard() {
  const [profile, setProfile] = useState(null);
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadDashboard = async () => {
      try {
        const [profileRes, ordersRes] = await Promise.all([
          api.get("/auth/profile"),
          api.get("/orders/my"),
        ]);
        setProfile(profileRes.data);
        setOrders(ordersRes.data);
      } finally {
        setLoading(false);
      }
    };

    loadDashboard();
  }, []);

  const getPreviewImages = (order) =>
    (order.previewImages?.length ? order.previewImages : order.products.map((item) => item.image))
      .filter(Boolean)
      .slice(0, 3);

  return (
    <PanelLayout
      badge="Customer"
      title="Customer Panel"
      subtitle="Browse watches, place orders, and track every purchase."
      links={links}
    >
      <section className="panel-header-card">
        <div>
          <p className="panel-eyebrow">Welcome back</p>
          <h1 className="serif">{profile?.name || "Customer Dashboard"}</h1>
          <p className="panel-subtext">
            Manage your account, orders, and shopping activity from one place.
          </p>
        </div>
        <Link to="/watches" className="btn">
          Shop Watches
        </Link>
      </section>

      <section className="panel-stat-grid">
        <article className="panel-stat-card">
          <span>Total Orders</span>
          <strong>{loading ? "..." : orders.length}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Delivered</span>
          <strong>
            {loading ? "..." : orders.filter((order) => order.status === "Delivered").length}
          </strong>
        </article>
        <article className="panel-stat-card">
          <span>Pending</span>
          <strong>
            {loading ? "..." : orders.filter((order) => order.status !== "Delivered").length}
          </strong>
        </article>
      </section>

      <section className="panel-section">
        <div className="panel-section-head">
          <h2 className="serif">Recent Orders</h2>
          <Link to="/customer/orders">Track all</Link>
        </div>
        <div className="panel-list">
          {!orders.length && !loading ? (
            <div className="panel-empty-state">
              <p>No orders yet. Start exploring the collection.</p>
            </div>
          ) : (
            orders.slice(0, 4).map((order) => (
              <article key={order._id} className="panel-list-card panel-order-list-card">
                <div className="panel-order-list-summary">
                  <div className="panel-order-preview-stack">
                    {getPreviewImages(order).map((image, index) => (
                      <div key={`${order._id}-${index}`} className="panel-order-thumb">
                        <img src={resolveMediaUrl(image)} alt={order.products[index]?.name || "Ordered watch"} />
                      </div>
                    ))}
                  </div>
                  <div>
                    <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                    <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                  </div>
                </div>
                <div>
                  <strong>{order.itemCount || order.products.length} item(s)</strong>
                  <span>{order.status}</span>
                </div>
                <div className="panel-order-list-meta">
                  <strong>Rs {order.totalAmount.toLocaleString()}</strong>
                  <span>{order.paymentStatus}</span>
                  <Link to={`/customer/orders?id=${order._id}`} className="panel-inline-link">
                    Track order
                  </Link>
                </div>
              </article>
            ))
          )}
        </div>
      </section>
    </PanelLayout>
  );
}
