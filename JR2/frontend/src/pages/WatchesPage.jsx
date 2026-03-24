import { useEffect, useMemo, useState } from "react";
import { Link, useLocation, useNavigate, useSearchParams } from "react-router-dom";
import api from "../api/api";
import watchesData from "../assets/Categoriesdata";
import { WATCHES } from "../assets/dummywdata";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveMediaUrl } from "../utils/media";
import BR1 from "../assets/BR1.png";

const normalizeImages = (images = []) => images.map(resolveMediaUrl);
const getWatchImage = (watch) =>
  resolveMediaUrl(watch?.images?.[0] || watch?.imageUrl || watch?.image || "") || BR1;

const VALID_FILTERS = new Set(["all", "men", "women"]);

const normalizePrice = (price) => Number(String(price).replace(/[^\d]/g, ""));
const INITIAL_VISIBLE_COUNT = 12;
const SHOW_MORE_STEP = 12;

const normalizeToken = (value = "") =>
  String(value)
    .toLowerCase()
    .trim()
    .replace(/[\s\-_]+/g, "")
    .replace(/[^a-z0-9]/g, "");

const inferGender = (watch, brandKey = "") => {
  const name = String(watch.name || "").toLowerCase();
  const brand = String(brandKey || watch.brand || "").toLowerCase();

  if (watch.gender && VALID_FILTERS.has(watch.gender.toLowerCase())) {
    return watch.gender.toLowerCase();
  }

  if (
    brand === "cartier" ||
    brand === "jaeger-lecoultre" ||
    brand === "patek-philippe" ||
    name.includes("lady") ||
    name.includes("panthere") ||
    name.includes("de ville")
  ) {
    return "women";
  }

  return "men";
};

export default function WatchesPage() {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [searchParams, setSearchParams] = useSearchParams();
  const [dbWatches, setDbWatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const [cartMessage, setCartMessage] = useState("");
  const [visibleCount, setVisibleCount] = useState(INITIAL_VISIBLE_COUNT);

  const activeFilter = VALID_FILTERS.has((searchParams.get("filter") || "all").toLowerCase())
    ? (searchParams.get("filter") || "all").toLowerCase()
    : "all";
  const searchTerm = searchParams.get("q") || "";

  const localWatches = useMemo(() => {
    const all = [];

    WATCHES.forEach((watch) => {
      all.push({
        ...watch,
        _id: `feature-${watch.id}`,
        images: [watch.img],
        category: "Luxury Heritage",
        brand: watch.name,
        gender: inferGender(watch),
        price: normalizePrice(watch.price),
        description: watch.desc,
        isLocal: true,
      });
    });

    Object.entries(watchesData).forEach(([brand, list]) => {
      list.forEach((watch) => {
        all.push({
          ...watch,
          _id: `brand-${brand}-${watch.id}`,
          images: [watch.image],
          brand,
          gender: inferGender(watch, brand),
          category: brand.toUpperCase(),
          price: normalizePrice(watch.price),
          description: watch.desc,
          isLocal: true,
        });
      });
    });

    return all;
  }, []);

  useEffect(() => {
    const fetchWatches = async () => {
      try {
        const { data } = await api.get("/products");
        const productList = data.products || (Array.isArray(data) ? data : []);

        if (productList.length > 0) {
          const normalizedData = productList.map((item) => ({
            ...item,
            images: normalizeImages(item.images?.length ? item.images : [item.imageUrl].filter(Boolean)),
            gender: inferGender(item, item.brand || item.category?.name || item.category),
            description: item.description,
            isLocal: false,
          }));
          setDbWatches(normalizedData);
        }
      } catch (err) {
        console.warn("Failed to fetch watches from DB, using internal catalog:", err);
      } finally {
        setLoading(false);
      }
    };

    fetchWatches();
  }, []);

  useEffect(() => {
    if (!cartMessage) {
      return undefined;
    }

    const timer = setTimeout(() => setCartMessage(""), 2200);
    return () => clearTimeout(timer);
  }, [cartMessage]);

  const allWatches = useMemo(() => {
    const combined = [...dbWatches, ...localWatches];
    return combined;
  }, [dbWatches, localWatches]);

  const filteredWatches = useMemo(() => {
    const normalizedQuery = searchTerm.trim().toLowerCase();
    const normalizedToken = normalizeToken(searchTerm);
    const knownBrandTokens = new Set(Object.keys(watchesData).map(normalizeToken));
    const queryIsBrand = normalizedToken.length >= 2 && knownBrandTokens.has(normalizedToken);

    return allWatches.filter((watch) => {
      const matchFilter =
        activeFilter === "all" || watch.gender?.toLowerCase() === activeFilter;

      if (!normalizedQuery) {
        return matchFilter;
      }

      const nameMatch = String(watch.name || "").toLowerCase().includes(normalizedQuery);
      const brandValue = String(watch.brand || "");
      const brandToken = normalizeToken(brandValue);
      const brandMatch = brandValue.toLowerCase().includes(normalizedQuery);

      const matchSearch = queryIsBrand ? brandToken === normalizedToken : nameMatch || brandMatch;

      return matchFilter && matchSearch;
    });
  }, [activeFilter, allWatches, searchTerm]);

  const visibleWatches = useMemo(
    () => filteredWatches.slice(0, visibleCount),
    [filteredWatches, visibleCount]
  );
  const hasMore = visibleCount < filteredWatches.length;

  useEffect(() => {
    setVisibleCount(INITIAL_VISIBLE_COUNT);
  }, [activeFilter, searchTerm]);

  const updateFilters = (nextFilter, nextQuery) => {
    const params = new URLSearchParams();

    if (nextFilter && nextFilter !== "all") {
      params.set("filter", nextFilter);
    }

    if (nextQuery.trim()) {
      params.set("q", nextQuery.trim());
    }

    setSearchParams(params);
  };

  const handleBuyNow = (watch) => {
    if (!user) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname + location.search)}`);
      return;
    }

    addToCart({
      ...watch,
      _id: watch._id,
      price: typeof watch.price === "number" ? watch.price : normalizePrice(watch.price),
      imageUrl: watch.images?.[0] || watch.image,
      images: watch.images || [watch.image].filter(Boolean),
      description: watch.description || watch.desc,
    });
    setCartMessage(`${watch.name} added to the cart.`);
  };

  if (loading) {
    return <div className="page page-loading">Loading timepieces...</div>;
  }

  return (
    <div className="page" style={{ paddingTop: "40px", position: "relative" }}>
      {cartMessage && <div className="catalog-toast">{cartMessage}</div>}

      <header className="watch-list-header" style={{ marginBottom: "32px" }}>
        <h1 className="serif" style={{ fontSize: "3rem", marginBottom: "16px" }}>
          Timepieces Curated
        </h1>

        <div
          style={{
            display: "flex",
            alignItems: "center",
            justifyContent: "space-between",
            flexWrap: "wrap",
            gap: "20px",
          }}
        >
          <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
            <div
              style={{
                display: "flex",
                gap: "8px",
                background: "#f0f0f0",
                padding: "6px",
                borderRadius: "30px",
              }}
            >
              {["all", "men", "women"].map((filter) => (
                <button
                  key={filter}
                  onClick={() => updateFilters(filter, searchTerm)}
                  style={{
                    padding: "8px 20px",
                    borderRadius: "25px",
                    border: "none",
                    textTransform: "capitalize",
                    cursor: "pointer",
                    backgroundColor: activeFilter === filter ? "#1a1a1a" : "transparent",
                    color: activeFilter === filter ? "#fff" : "#666",
                    fontWeight: "500",
                    transition: "0.3s",
                  }}
                >
                  {filter}
                </button>
              ))}
            </div>
            <div style={{ color: "#888", fontSize: "0.9rem" }}>{filteredWatches.length} items</div>
          </div>

          <div style={{ position: "relative", width: "300px" }}>
            <input
              type="text"
              placeholder="Search by name, brand..."
              value={searchTerm}
              onChange={(event) => updateFilters(activeFilter, event.target.value)}
              style={{
                width: "100%",
                padding: "12px 20px 12px 45px",
                borderRadius: "30px",
                border: "1px solid #ddd",
                background: "#fff",
                fontSize: "0.9rem",
              }}
            />
            <span
              style={{
                position: "absolute",
                left: "18px",
                top: "50%",
                transform: "translateY(-50%)",
                opacity: 0.4,
              }}
            >
              🔍
            </span>
          </div>
        </div>
      </header>

      <main className="watch-grid">
        {visibleWatches.map((watch) => (
          <article
            key={watch._id}
            className="watch-item-card"
            style={{ display: "flex", flexDirection: "column", gap: "8px", position: "relative" }}
          >
            <Link to={`/product/${watch._id}`} style={{ display: "flex", flexDirection: "column", height: "100%" }}>
              <div
                className="watch-item-image"
                style={{
                  marginBottom: "14px",
                  height: "280px",
                  background: "#fff",
                  borderRadius: "24px",
                  display: "flex",
                  alignItems: "center",
                  justifyContent: "center",
                  overflow: "hidden",
                  boxShadow: "0 8px 30px rgba(0,0,0,0.04)",
                }}
              >
                <img
                  src={getWatchImage(watch)}
                  alt={watch.name}
                  style={{ maxHeight: "85%", maxWidth: "85%", objectFit: "contain", transition: "0.4s transform" }}
                  onError={(event) => {
                    if (event.currentTarget.src !== BR1) {
                      event.currentTarget.src = BR1;
                    }
                  }}
                />
              </div>
              <div style={{ padding: "0 5px" }}>
                <div
                  className="watch-item-brand"
                  style={{
                    color: "#888",
                    fontSize: "0.75rem",
                    textTransform: "uppercase",
                    letterSpacing: "1px",
                    marginBottom: "6px",
                  }}
                >
                  {watch.category || "Luxury Collection"}
                </div>
                <h3
                  className="watch-item-name serif"
                  style={{
                    margin: "0 0 8px",
                    fontSize: "1.25rem",
                    fontWeight: "500",
                    color: "#1a1a1a",
                    lineHeight: "1.4",
                  }}
                >
                  {watch.name}
                </h3>
              </div>
            </Link>

            <div
              style={{
                padding: "0 5px",
                display: "flex",
                justifyContent: "space-between",
                alignItems: "center",
                marginTop: "auto",
              }}
            >
              <div className="watch-item-price" style={{ fontWeight: "700", fontSize: "1.2rem", color: "#1a1a1a" }}>
                Rs {Number(watch.price || 0).toLocaleString()}
              </div>
              <button
                className="btn"
                style={{ padding: "8px 16px", fontSize: "0.8rem" }}
                onClick={(event) => {
                  event.preventDefault();
                  handleBuyNow(watch);
                }}
              >
                Buy Now
              </button>
            </div>
          </article>
        ))}
      </main>

      {hasMore && (
        <div style={{ display: "flex", justifyContent: "center", marginTop: "32px" }}>
          <button
            type="button"
            className="btn"
            onClick={() => setVisibleCount((prev) => prev + SHOW_MORE_STEP)}
          >
            Show More
          </button>
        </div>
      )}

      {filteredWatches.length === 0 && (
        <div style={{ textAlign: "center", padding: "100px 0", color: "#888" }}>
          No timepieces found matching your search.
        </div>
      )}
    </div>
  );
}
