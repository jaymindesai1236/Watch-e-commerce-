import { useEffect, useState } from "react";
import api from "../../api/api";
import PanelLayout from "../PanelLayout";

const links = [
  { to: "/seller/dashboard", label: "Dashboard" },
  { to: "/seller/add-product", label: "Add Product", end: true },
  { to: "/seller/orders", label: "Orders" },
];

export default function AddProduct() {
  const [categories, setCategories] = useState([]);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [uploading, setUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");
  const [form, setForm] = useState({
    name: "",
    brand: "",
    category: "",
    price: "",
    stock: "",
    imageUrl: "",
    description: "",
  });

  useEffect(() => {
    api
      .get("/categories")
      .then(({ data }) => {
        setCategories(data);
        if (data[0]) {
          setForm((current) => ({ ...current, category: data[0]._id }));
        }
      })
      .catch(console.error);
  }, []);

  const onChange = (event) => {
    setForm((current) => ({
      ...current,
      [event.target.name]: event.target.value,
    }));
  };

  const handleImageUpload = async (event) => {
    const file = event.target.files?.[0];
    if (!file) {
      return;
    }

    setUploadError("");
    setUploading(true);

    try {
      const formData = new FormData();
      formData.append("image", file);
      const { data } = await api.post("/upload", formData, {
        headers: { "Content-Type": "multipart/form-data" },
      });
      if (data?.path) {
        setForm((current) => ({ ...current, imageUrl: data.path }));
        setMessage("Image uploaded successfully.");
      } else {
        setUploadError("Upload completed but no image path was returned.");
      }
    } catch (err) {
      setUploadError(err.response?.data?.message || "Image upload failed.");
    } finally {
      setUploading(false);
    }
  };

  const submitHandler = async (event) => {
    event.preventDefault();
    setMessage("");
    setError("");

    try {
      await api.post("/products", {
        ...form,
        price: Number(form.price),
        stock: Number(form.stock),
      });
      setMessage("Product created successfully.");
      setForm((current) => ({
        ...current,
        name: "",
        brand: "",
        price: "",
        stock: "",
        imageUrl: "",
        description: "",
      }));
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create product.");
    }
  };

  return (
    <PanelLayout
      badge="Seller"
      title="Add Product"
      subtitle="Create new listings using your existing watch imagery."
      links={links}
    >
      <section className="panel-section">
        <div className="panel-section-head">
          <h1 className="serif">Add New Luxury Watch</h1>
        </div>
        <form className="panel-form" onSubmit={submitHandler}>
          <div className="panel-form-grid">
            <label>
              Product Name
              <input name="name" value={form.name} onChange={onChange} required />
            </label>
            <label>
              Brand
              <input name="brand" value={form.brand} onChange={onChange} required />
            </label>
            <label>
              Category
              <select
                className="panel-select"
                name="category"
                value={form.category}
                onChange={onChange}
                required
              >
                {categories.map((category) => (
                  <option key={category._id} value={category._id}>
                    {category.name}
                  </option>
                ))}
              </select>
            </label>
            <label>
              Price
              <input
                type="number"
                name="price"
                value={form.price}
                onChange={onChange}
                required
              />
            </label>
            <label>
              Stock
              <input
                type="number"
                name="stock"
                value={form.stock}
                onChange={onChange}
                required
              />
            </label>
            <label>
              Image URL / Asset Path
              <input
                name="imageUrl"
                value={form.imageUrl}
                onChange={onChange}
                placeholder="https://... or /uploads/your-file.jpg"
                required
              />
            </label>
            <label>
              Or Upload Image
              <input
                type="file"
                accept="image/*"
                onChange={handleImageUpload}
                disabled={uploading}
              />
            </label>
          </div>
          <label>
            Description
            <textarea
              name="description"
              rows="5"
              value={form.description}
              onChange={onChange}
              required
            />
          </label>
          {message && <p className="panel-inline-message panel-inline-success">{message}</p>}
          {error && <p className="panel-inline-message panel-inline-error">{error}</p>}
          {uploadError && (
            <p className="panel-inline-message panel-inline-error">{uploadError}</p>
          )}
          <button type="submit" className="btn">
            {uploading ? "Uploading..." : "Add Product Listing"}
          </button>
        </form>
      </section>
    </PanelLayout>
  );
}
