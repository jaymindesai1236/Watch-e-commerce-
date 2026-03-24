import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import watchesData from "../assets/Categoriesdata";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveMediaUrl } from "../utils/media";
import BR1 from "../assets/BR1.png";

const formatBrandName = (value = "") =>
  value
    .split("-")
    .filter(Boolean)
    .map((part) => part.charAt(0).toUpperCase() + part.slice(1))
    .join(" ");

const normalizePrice = (price) => Number(String(price).replace(/[^\d]/g, ""));
const getWatchImage = (watch) =>
  resolveMediaUrl(watch?.images?.[0] || watch?.imageUrl || watch?.image || "") || BR1;

export default function BrandCollectionPage() {
  const { brandName } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const [cartMessage, setCartMessage] = useState("");
  const [dbWatches, setDbWatches] = useState([]);
  const [page, setPage] = useState(1);
  const [limit] = useState(4);

  const brandWatches = useMemo(() => {
    const key = brandName?.toLowerCase();
    return watchesData[key] || [];
  }, [brandName]);

  useEffect(() => {
    const fetchBrandProducts = async () => {
      if (!brandName) {
        setDbWatches([]);
        return;
      }

      try {
        const { data } = await api.get(`/products?brand=${encodeURIComponent(brandName)}`);
        const productList = data.products || (Array.isArray(data) ? data : []);
        const normalized = productList.map((item) => ({
          ...item,
          images: (item.images?.length ? item.images : [item.imageUrl].filter(Boolean)).map(
            resolveMediaUrl
          ),
          isLocal: false,
        }));
        setDbWatches(normalized);
      } catch (err) {
        console.warn("Failed to fetch brand products from DB:", err);
        setDbWatches([]);
      }
    };

    fetchBrandProducts();
  }, [brandName]);

  const combinedWatches = useMemo(() => {
    const local = brandWatches.map((watch) => ({
      ...watch,
      _id: `brand-${brandName?.toLowerCase() || "brand"}-${watch.id}`,
      images: [watch.image],
      imageUrl: watch.image,
      description: watch.desc,
      isLocal: true,
    }));

    return [...dbWatches, ...local];
  }, [brandName, brandWatches, dbWatches]);

  const totalPages = Math.max(1, Math.ceil(combinedWatches.length / limit));
  const paginatedWatches = useMemo(() => {
    const start = (page - 1) * limit;
    return combinedWatches.slice(start, start + limit);
  }, [combinedWatches, limit, page]);

  useEffect(() => {
    setPage(1);
  }, [brandName]);

  useEffect(() => {
    setPage((prev) => Math.min(prev, totalPages));
  }, [totalPages]);

  useEffect(() => {
    if (!cartMessage) {
      return undefined;
    }

    const timer = setTimeout(() => setCartMessage(""), 2200);
    return () => clearTimeout(timer);
  }, [cartMessage]);

  const handleBuyNow = (watch) => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }

    addToCart({
      ...watch,
      _id: watch._id || `brand-${brandName?.toLowerCase() || "brand"}-${watch.id}`,
      price: normalizePrice(watch.price),
      images: watch.images?.length ? watch.images : [watch.image].filter(Boolean),
      imageUrl: watch.images?.[0] || watch.image,
      description: watch.description || watch.desc,
    });
    setCartMessage(`${watch.name} added to the cart.`);
  };

  const displayBrandName = formatBrandName(brandName);

  return (
    <div
      className="page"
      style={{ paddingTop: "40px", background: "#f8f9fa", minHeight: "100vh", position: "relative" }}
    >
      {cartMessage && <div className="catalog-toast">{cartMessage}</div>}

      <header
        style={{ display: "flex", alignItems: "center", marginBottom: "50px", position: "relative" }}
      >
        <button
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/");
            }
          }}
          style={{
            display: "flex",
            alignItems: "center",
            gap: "8px",
            padding: "10px 20px",
            borderRadius: "25px",
            border: "none",
            background: "#e9ecef",
            cursor: "pointer",
            fontSize: "1rem",
            fontWeight: "500",
          }}
        >
          <span style={{ fontSize: "1.2rem" }}>&larr;</span> Back
        </button>

        <div
          style={{
            position: "absolute",
            left: "50%",
            transform: "translateX(-50%)",
            padding: "15px 40px",
            borderRadius: "50px",
            border: "1px solid #dee2e6",
            background: "#fff",
            boxShadow: "0 5px 15px rgba(0,0,0,0.05)",
          }}
        >
          <h1 className="serif" style={{ margin: 0, fontSize: "2.2rem", whiteSpace: "nowrap" }}>
            {displayBrandName} Collections
          </h1>
        </div>
      </header>

      <main
        style={{
          display: "grid",
          gridTemplateColumns: "repeat(4, 1fr)",
          gap: "24px",
          paddingTop: "20px",
        }}
      >
        {paginatedWatches.map((watch) => {
          const productId = watch._id || `brand-${brandName?.toLowerCase() || "brand"}-${watch.id}`;
          const imageSrc = getWatchImage(watch);
          return (
          <article
            key={productId}
            className="brand-catalog-card"
            style={{
              background: "#fff",
              borderRadius: "20px",
              overflow: "hidden",
              boxShadow: "0 10px 30px rgba(0,0,0,0.08)",
              display: "flex",
              flexDirection: "column",
            }}
          >
            <div
              className="brand-catalog-media"
              style={{
                height: "240px",
                padding: "15px",
                background: "#f1f3f5",
                display: "grid",
                placeItems: "center",
              }}
            >
              <img
                src={imageSrc}
                alt={watch.name}
                style={{ maxHeight: "100%", maxWidth: "100%", objectFit: "contain" }}
                onError={(event) => {
                  if (event.currentTarget.src !== BR1) {
                    event.currentTarget.src = BR1;
                  }
                }}
              />
            </div>

            <div style={{ padding: "20px", flex: 1, display: "flex", flexDirection: "column" }}>
              <h3 style={{ margin: "0 0 10px", fontSize: "1.1rem", fontWeight: "700", color: "#343a40" }}>
                {watch.name}
              </h3>
              <p
                style={{ margin: "0 0 20px", fontSize: "0.9rem", color: "#6c757d", lineHeight: "1.4" }}
              >
                {watch.desc || "Exquisite luxury timepiece crafted with precision."}
              </p>

              <div
                style={{
                  marginTop: "auto",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "space-between",
                  gap: "12px",
                }}
              >
                <div style={{ fontWeight: "700", fontSize: "1.1rem", color: "#212529" }}>
                  Rs {normalizePrice(watch.price).toLocaleString()}
                </div>
                <div className="brand-catalog-actions">
                  <Link
                    to={`/product/${productId}`}
                    className="btn alt brand-catalog-action"
                    style={{ padding: "8px 16px", fontSize: "0.85rem", fontWeight: "600" }}
                  >
                    View
                  </Link>
                  <button
                    onClick={() => handleBuyNow(watch)}
                    className="btn brand-catalog-action"
                    style={{ padding: "8px 16px", fontSize: "0.85rem", fontWeight: "600" }}
                  >
                    Buy Now
                  </button>
                </div>
              </div>
            </div>
          </article>
          );
        })}
      </main>

      {combinedWatches.length > 0 && (
        <div className="panel-pagination" style={{ marginTop: "24px", justifyContent: "center" }}>
          <button
            type="button"
            className="panel-action-btn"
            disabled={page <= 1}
            onClick={() => setPage((prev) => Math.max(1, prev - 1))}
          >
            Prev
          </button>
          <span>
            Page {page} of {totalPages}
          </span>
          <button
            type="button"
            className="panel-action-btn"
            disabled={page >= totalPages}
            onClick={() => setPage((prev) => Math.min(totalPages, prev + 1))}
          >
            Next
          </button>
        </div>
      )}

      {combinedWatches.length === 0 && (
        <div style={{ textAlign: "center", padding: "100px 0", color: "#888" }}>
          No timepieces found for this brand yet.
        </div>
      )}
    </div>
  );
}
