import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";
import { resolveMediaUrl } from "../../utils/media";

const links = [
  { to: "/customer/dashboard", label: "Dashboard" },
  { to: "/customer/cart", label: "Cart" },
  { to: "/customer/orders", label: "Track Orders", end: true },
];

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered"];

const getTimelineSteps = (currentStatus) => {
  const currentIndex = ORDER_STATUSES.indexOf(currentStatus);

  return [
    {
      label: "Order Confirmed",
      description: "Your payment is captured and the order is queued.",
      status:
        currentIndex >= 1 ? "completed" : currentIndex === 0 ? "active" : "pending",
    },
    {
      label: "Preparing Shipment",
      description: "The seller is packing and verifying your watch.",
      status:
        currentIndex >= 2 ? "completed" : currentIndex === 1 ? "active" : "pending",
    },
    {
      label: "In Transit",
      description: "Your package is on the way to the delivery address.",
      status:
        currentIndex >= 3 ? "completed" : currentIndex === 2 ? "active" : "pending",
    },
    {
      label: "Delivered",
      description: "The order has reached the destination successfully.",
      status: currentIndex === 3 ? "completed" : "pending",
    },
  ];
};

export default function OrderTracking() {
  const location = useLocation();
  const orderId = new URLSearchParams(location.search).get("id");
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadOrders = async () => {
      try {
        const { data } = await api.get("/orders/my");
        setOrders(data);
      } catch (error) {
        console.error("Order fetch failed", error);
      } finally {
        setLoading(false);
      }
    };

    loadOrders();
  }, []);

  const selectedOrder = useMemo(() => {
    if (!orders.length) {
      return null;
    }

    if (orderId) {
      return orders.find((order) => order._id === orderId) || null;
    }

    return orders[0];
  }, [orderId, orders]);

  if (loading) {
    return <div className="page page-loading">Locating your shipment...</div>;
  }

  return (
    <PanelLayout
      badge="Customer"
      title="Customer Panel"
      subtitle="Browse watches, place orders, and track every purchase."
      links={links}
    >
      <section className="panel-header-card">
        <div>
          <p className="panel-eyebrow">Order center</p>
          <h1 className="serif">Track Your Orders</h1>
          <p className="panel-subtext">
            Review every order, follow shipment progress, and see the watches inside each purchase.
          </p>
        </div>
        <Link to="/watches" className="btn">
          Continue Shopping
        </Link>
      </section>

      {!orders.length ? (
        <section className="panel-section">
          <div className="panel-empty-state">
            <p>No orders yet. Start exploring the collection.</p>
          </div>
        </section>
      ) : (
        <div className="panel-order-tracking-grid">
          <section className="panel-section">
            <div className="panel-section-head">
              <h2 className="serif">Order List</h2>
              <span className="panel-caption">{orders.length} orders</span>
            </div>
            <div className="panel-order-card-grid">
              {orders.map((order) => {
                const isActive = selectedOrder?._id === order._id;
                const previewImages = (
                  order.previewImages?.length
                    ? order.previewImages
                    : order.products.map((item) => item.image)
                )
                  .filter(Boolean)
                  .slice(0, 3);

                return (
                  <Link
                    key={order._id}
                    to={`/customer/orders?id=${order._id}`}
                    className={`panel-order-card ${isActive ? "is-active" : ""}`}
                  >
                    <div className="panel-order-card-top">
                      <strong>#{order._id.slice(-8).toUpperCase()}</strong>
                      <span className={`panel-status-badge status-${order.status.toLowerCase()}`}>
                        {order.status}
                      </span>
                    </div>
                    <div className="panel-order-preview-row">
                      {previewImages.map((image, index) => (
                        <div key={`${order._id}-${index}`} className="panel-order-thumb large">
                          <img
                            src={resolveMediaUrl(image)}
                            alt={order.products[index]?.name || "Ordered watch"}
                          />
                        </div>
                      ))}
                    </div>
                    <div className="panel-order-card-meta">
                      <span>{new Date(order.createdAt).toLocaleDateString()}</span>
                      <span>{order.itemCount || order.products.length} items</span>
                    </div>
                    <strong className="panel-order-total">Rs {order.totalAmount.toLocaleString()}</strong>
                  </Link>
                );
              })}
            </div>
          </section>

          <section className="panel-section">
            {selectedOrder ? (
              <>
                <div className="panel-section-head">
                  <div>
                    <h2 className="serif">Order Details</h2>
                    <p className="panel-subtext compact">
                      Tracking order #{selectedOrder._id.slice(-8).toUpperCase()}
                    </p>
                  </div>
                  <span
                    className={`panel-status-badge status-${selectedOrder.status.toLowerCase()}`}
                  >
                    {selectedOrder.status}
                  </span>
                </div>

                <div className="panel-timeline">
                  {getTimelineSteps(selectedOrder.status).map((step) => (
                    <div key={step.label} className={`panel-timeline-step ${step.status}`}>
                      <div className="panel-timeline-dot" />
                      <div>
                        <strong>{step.label}</strong>
                        <p>{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="panel-order-detail-meta">
                  <article className="panel-detail-card">
                    <span>Payment</span>
                    <strong>{selectedOrder.paymentStatus}</strong>
                    <p>{selectedOrder.paymentMethod}</p>
                  </article>
                  <article className="panel-detail-card">
                    <span>Shipping Address</span>
                    <strong>{selectedOrder.shippingAddress?.street || "Address unavailable"}</strong>
                    <p>
                      {selectedOrder.shippingAddress?.city || "-"},{" "}
                      {selectedOrder.shippingAddress?.state || "-"}{" "}
                      {selectedOrder.shippingAddress?.zip || "-"}
                    </p>
                  </article>
                </div>

                <div className="panel-order-products">
                  {selectedOrder.products.map((item) => (
                    <article key={item._id} className="panel-order-product">
                      <div className="panel-order-product-image">
                        <img src={resolveMediaUrl(item.image)} alt={item.name} />
                      </div>
                      <div className="panel-order-product-copy">
                        <strong>{item.name}</strong>
                        <span>
                          Qty {item.quantity} - Rs {item.price.toLocaleString()} each
                        </span>
                      </div>
                      <div className="panel-order-product-side">
                        <span
                          className={`panel-status-badge status-${String(
                            item.status || "pending"
                          ).toLowerCase()}`}
                        >
                          {item.status || "Pending"}
                        </span>
                        <strong>
                          Rs{" "}
                          {Number(
                            item.subtotal ?? Number(item.price || 0) * Number(item.quantity || 0)
                          ).toLocaleString()}
                        </strong>
                      </div>
                    </article>
                  ))}
                </div>
              </>
            ) : (
              <div className="panel-empty-state">
                <p>Order not found.</p>
              </div>
            )}
          </section>
        </div>
      )}
    </PanelLayout>
  );
}
