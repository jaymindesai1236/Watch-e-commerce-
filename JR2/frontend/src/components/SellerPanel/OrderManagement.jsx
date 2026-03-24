import { useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";
import { resolveMediaUrl } from "../../utils/media";

const links = [
  { to: "/seller/dashboard", label: "Dashboard" },
  { to: "/seller/add-product", label: "Add Product" },
  { to: "/seller/orders", label: "Orders", end: true },
];

export default function OrderManagement() {
  const [orders, setOrders] = useState([]);
  const [message, setMessage] = useState("");

  const loadOrders = async () => {
    const { data } = await api.get("/seller/orders");
    setOrders(data);
  };

  useEffect(() => {
    loadOrders().catch(console.error);
  }, []);

  const updateStatus = async (orderId, status) => {
    await api.put(`/orders/${orderId}/status`, { status });
    setMessage("Order status updated successfully.");
    loadOrders().catch(console.error);
  };

  return (
    <PanelLayout
      badge="Seller"
      title="Order Management"
      subtitle="Update shipment progress for your products only."
      links={links}
    >
      <section className="panel-section">
        <div className="panel-section-head">
          <h1 className="serif">Manage Sales & Orders</h1>
        </div>
        {message && <p className="panel-inline-message panel-inline-success">{message}</p>}
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Order ID</th>
                <th>Customer</th>
                <th>Products</th>
                <th>Date</th>
                <th>Seller Total</th>
                <th>Status</th>
              </tr>
            </thead>
            <tbody>
              {orders.map((order) => (
                <tr key={order._id}>
                  <td>#{order._id.slice(-8).toUpperCase()}</td>
                  <td>{order.user?.name || "Customer"}</td>
                  <td>
                    <div className="panel-table-product-list">
                      {order.products.map((item) => (
                        <div key={item._id} className="panel-table-product-item">
                          <div className="panel-table-product-thumb">
                            <img src={resolveMediaUrl(item.image)} alt={item.name} />
                          </div>
                          <div>
                            <strong>{item.name}</strong>
                            <span>Qty {item.quantity}</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </td>
                  <td>{new Date(order.createdAt).toLocaleDateString()}</td>
                  <td>Rs {order.sellerSubtotal.toLocaleString()}</td>
                  <td>
                    <select
                      className="panel-select"
                      value={order.sellerStatus}
                      onChange={(event) => updateStatus(order._id, event.target.value)}
                    >
                      <option value="Pending" disabled>
                        Pending
                      </option>
                      <option value="Processing">Processing</option>
                      <option value="Shipped">Shipped</option>
                      <option value="Delivered">Delivered</option>
                    </select>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          {!orders.length && <p className="panel-loading-text">No seller orders yet.</p>}
        </div>
      </section>
    </PanelLayout>
  );
}
