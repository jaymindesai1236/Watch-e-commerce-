import { Fragment, useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";
import { resolveMediaUrl } from "../../utils/media";

const links = [
  { to: "/seller/dashboard", label: "Dashboard", end: true },
  { to: "/seller/add-product", label: "Add Product" },
  { to: "/seller/orders", label: "Orders" },
];

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [report, setReport] = useState(null);
  const [products, setProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [productMessage, setProductMessage] = useState("");
  const [productError, setProductError] = useState("");
  const [editingId, setEditingId] = useState("");
  const [editForm, setEditForm] = useState({
    name: "",
    brand: "",
    category: "",
    price: "",
    stock: "",
    imageUrl: "",
    description: "",
  });
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [savingId, setSavingId] = useState("");
  const [deletingId, setDeletingId] = useState("");

  const refreshDashboard = async () => {
    const [statsRes, reportRes, productsRes, categoriesRes] = await Promise.all([
      api.get("/seller/dashboard"),
      api.get("/seller/reports/sales"),
      api.get("/seller/products"),
      api.get("/categories"),
    ]);
    setStats(statsRes.data);
    setReport(reportRes.data);
    setProducts(productsRes.data || []);
    setCategories(categoriesRes.data || []);
  };

  useEffect(() => {
    refreshDashboard().catch(console.error);
  }, []);

  const startEdit = (product) => {
    setProductMessage("");
    setProductError("");
    setUploadError("");
    setEditingId(product._id);
    setEditForm({
      name: product.name || "",
      brand: product.brand || "",
      category: product.category || "",
      price: product.price ?? "",
      stock: product.stock ?? "",
      imageUrl: product.imageUrl || product.images?.[0] || "",
      description: product.description || "",
    });
  };

  const cancelEdit = () => {
    setEditingId("");
    setUploadError("");
    setSavingId("");
  };

  const onEditChange = (event) => {
    setEditForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleEditUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) return;

    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (data?.path) {
        setEditForm((current) => ({ ...current, imageUrl: data.path }));
        setProductMessage("Image uploaded successfully.");
      } else {
        setUploadError("Upload completed but no image path was returned.");
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const saveEdit = async (productId) => {
    setProductMessage("");
    setProductError("");
    setSavingId(productId);

    try {
      const payload = {
        name: editForm.name,
        brand: editForm.brand,
        category: editForm.category,
        price: Number(editForm.price),
        stock: Number(editForm.stock),
        description: editForm.description,
      };

      if (editForm.imageUrl) {
        payload.imageUrl = editForm.imageUrl;
      }

      await api.put(`/products/${productId}`, payload);
      setProductMessage("Product updated successfully.");
      setEditingId("");
      await refreshDashboard();
    } catch (err) {
      setProductError(err.response?.data?.message || "Failed to update product.");
    } finally {
      setSavingId("");
    }
  };

  const deleteProduct = async (productId) => {
    const confirmed = window.confirm(
      "Delete this product? It will be removed from the store."
    );
    if (!confirmed) return;

    setProductMessage("");
    setProductError("");
    setDeletingId(productId);

    try {
      await api.delete(`/products/${productId}`);
      setProductMessage("Product deleted successfully.");
      await refreshDashboard();
    } catch (err) {
      setProductError(err.response?.data?.message || "Failed to delete product.");
    } finally {
      setDeletingId("");
    }
  };

  return (
    <PanelLayout
      badge="Seller"
      title="Seller Workspace"
      subtitle="Manage products, orders, stock, and sales performance."
      links={links}
    >
      <section className="panel-header-card">
        <div>
          <p className="panel-eyebrow">Business overview</p>
          <h1 className="serif">Seller Dashboard</h1>
          <p className="panel-subtext">
            Track your inventory and monitor how your collection is performing.
          </p>
        </div>
      </section>

      <section className="panel-stat-grid">
        <article className="panel-stat-card">
          <span>Active Products</span>
          <strong>{stats?.totalProducts ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Low Stock</span>
          <strong>{stats?.lowStockProducts ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Total Orders</span>
          <strong>{stats?.totalOrders ?? "..."}</strong>
        </article>
        <article className="panel-stat-card">
          <span>Total Revenue</span>
          <strong>Rs {(stats?.totalRevenue ?? 0).toLocaleString()}</strong>
        </article>
      </section>

      <section className="panel-section">
        <div className="panel-section-head">
          <h2 className="serif">Your Products</h2>
        </div>
        {productMessage && (
          <p className="panel-inline-message panel-inline-success">{productMessage}</p>
        )}
        {productError && (
          <p className="panel-inline-message panel-inline-error">{productError}</p>
        )}
        {uploadError && (
          <p className="panel-inline-message panel-inline-error">{uploadError}</p>
        )}
        <div className="panel-table-wrap">
          <table className="panel-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Price</th>
                <th>Stock</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {products.map((product) => (
                <Fragment key={product._id}>
                  <tr>
                    <td>
                      <div className="panel-table-product-item">
                        <div className="panel-table-product-thumb">
                          <img
                            src={resolveMediaUrl(product.imageUrl || product.images?.[0])}
                            alt={product.name}
                          />
                        </div>
                        <div>
                          <strong>{product.name}</strong>
                          <span>
                            {product.brand} · {product.category || "Uncategorized"}
                          </span>
                        </div>
                      </div>
                    </td>
                    <td>Rs {Number(product.price).toLocaleString()}</td>
                    <td>{product.stock}</td>
                    <td>
                      <button
                        type="button"
                        className="btn alt"
                        onClick={() => startEdit(product)}
                      >
                        Edit
                      </button>
                      <button
                        type="button"
                        className="btn"
                        onClick={() => deleteProduct(product._id)}
                        disabled={deletingId === product._id}
                        style={{ marginLeft: "12px" }}
                      >
                        {deletingId === product._id ? "Deleting..." : "Delete"}
                      </button>
                    </td>
                  </tr>
                  {editingId === product._id && (
                    <tr>
                      <td colSpan={4}>
                        <form
                          className="panel-form"
                          onSubmit={(event) => {
                            event.preventDefault();
                            saveEdit(product._id);
                          }}
                        >
                          <div className="panel-form-grid">
                            <label>
                              Product Name
                              <input
                                name="name"
                                value={editForm.name}
                                onChange={onEditChange}
                                required
                              />
                            </label>
                            <label>
                              Brand
                              <input
                                name="brand"
                                value={editForm.brand}
                                onChange={onEditChange}
                                required
                              />
                            </label>
                            <label>
                              Category
                              {categories.length ? (
                                <select
                                  className="panel-select"
                                  name="category"
                                  value={editForm.category}
                                  onChange={onEditChange}
                                  required
                                >
                                  {categories.map((category) => (
                                    <option key={category._id} value={category.name}>
                                      {category.name}
                                    </option>
                                  ))}
                                </select>
                              ) : (
                                <input
                                  name="category"
                                  value={editForm.category}
                                  onChange={onEditChange}
                                  required
                                />
                              )}
                            </label>
                            <label>
                              Price
                              <input
                                type="number"
                                name="price"
                                value={editForm.price}
                                onChange={onEditChange}
                                required
                              />
                            </label>
                            <label>
                              Stock
                              <input
                                type="number"
                                name="stock"
                                value={editForm.stock}
                                onChange={onEditChange}
                                required
                              />
                            </label>
                            <label>
                              Image URL / Asset Path
                              <input
                                name="imageUrl"
                                value={editForm.imageUrl}
                                onChange={onEditChange}
                                placeholder="https://... or /uploads/your-file.jpg"
                              />
                            </label>
                            <label>
                              Or Upload Image
                              <input
                                type="file"
                                accept="image/*"
                                onChange={handleEditUpload}
                                disabled={uploading}
                              />
                            </label>
                          </div>
                          <label>
                            Description
                            <textarea
                              name="description"
                              rows="4"
                              value={editForm.description}
                              onChange={onEditChange}
                              required
                            />
                          </label>
                          <div style={{ display: "flex", gap: "12px" }}>
                            <button type="submit" className="btn" disabled={savingId === product._id}>
                              {savingId === product._id ? "Saving..." : "Save Changes"}
                            </button>
                            <button type="button" className="btn alt" onClick={cancelEdit}>
                              Cancel
                            </button>
                          </div>
                        </form>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))}
            </tbody>
          </table>
          {!products.length && <p className="panel-loading-text">No products yet.</p>}
        </div>
      </section>

      <section className="panel-section">
        <div className="panel-section-head">
          <h2 className="serif">Top Performing Products</h2>
        </div>
        <div className="panel-list">
          {report?.topProducts?.length ? (
            report.topProducts.slice(0, 5).map((product) => (
              <article key={product.name} className="panel-list-card">
                <div>
                  <strong>{product.name}</strong>
                  <span>{product.quantitySold} sold</span>
                </div>
                <div>
                  <strong>Rs {product.revenue.toLocaleString()}</strong>
                </div>
              </article>
            ))
          ) : (
            <div className="panel-empty-state">
              <p>No sales data available yet.</p>
            </div>
          )}
        </div>
      </section>
    </PanelLayout>
  );
}
