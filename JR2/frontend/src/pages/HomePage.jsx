import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import api from "../api/api";
import { brandList, flattenCatalog } from "../data/localCatalog";
import bannerVideo from "../assets/bannervideo.mp4";
import BL1 from "../assets/BL1.png";
import BM1 from "../assets/BM1.png";
import BR1 from "../assets/BR1.png";
import BrandCard from "../components/BrandCard";
import { resolveMediaUrl } from "../utils/media";

const normalizeImages = (images = []) => images.map(resolveMediaUrl);
const FALLBACK_WATCH_IMAGE = BR1;
const getPrimaryImage = (product) => {
  const resolved = resolveMediaUrl(
    product?.images?.[0] || product?.imageUrl || product?.image || ""
  );
  return resolved || FALLBACK_WATCH_IMAGE;
};
const handleImageError = (event) => {
  if (event.currentTarget.src !== FALLBACK_WATCH_IMAGE) {
    event.currentTarget.src = FALLBACK_WATCH_IMAGE;
  }
};
const formatPrice = (value) => `Rs ${Number(value || 0).toLocaleString("en-IN")}`;

const journalEntries = [
  {
    id: 1,
    image: BL1,
    quote: '"Elegance and Precision" - Asha K.',
    meta: "Asha K. - July 5, 2025",
    text: "The crystal detailing catches light beautifully and the movement feels refined enough for both formal evenings and daily wear.",
  },
  {
    id: 2,
    image: BM1,
    quote: '"Built Like a Tank" - Rohit S.',
    meta: "Rohit S. - June 26, 2025",
    text: "I wear my watch to work, the gym, and weekend rides. The shock resistance and battery life are exactly what I needed.",
  },
  {
    id: 3,
    image: BR1,
    quote: '"Quiet Luxury" - Mira T.',
    meta: "Mira T. - June 2, 2025",
    text: "The finishing feels premium without shouting. It has the sort of presence that gets noticed only by people who know watches.",
  },
];

export default function HomePage() {
  const location = useLocation();
  const localCatalog = useMemo(() => flattenCatalog(), []);
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [newArrivals, setNewArrivals] = useState([]);
  const [catalogReady, setCatalogReady] = useState(false);
  const [timeLeft, setTimeLeft] = useState({
    days: 2,
    hours: 12,
    minutes: 44,
    seconds: 37,
  });

  useEffect(() => {
    const mergeWithFallback = (primary, fallback, requiredCount) => {
      const byId = new Set();
      const merged = [];

      [...primary, ...fallback].forEach((item) => {
        if (!item) return;
        const key = item._id || item.id || `${item.name}-${merged.length}`;
        if (byId.has(key)) return;
        byId.add(key);
        merged.push(item);
      });

      return merged.slice(0, requiredCount);
    };

    const loadAllProducts = async () => {
      try {
        const { data } = await api.get("/products");

        if (Array.isArray(data) && data.length) {
          const normalized = data.map((item) => ({
            ...item,
            images: normalizeImages(
              item.images?.length
                ? item.images
                : [item.imageUrl || item.image].filter(Boolean)
            ),
          }));
          setFeaturedProducts(mergeWithFallback(normalized, localCatalog, 3));
          setNewArrivals(mergeWithFallback(normalized, localCatalog, 5));
          setCatalogReady(true);
          return;
        }

        setFeaturedProducts(localCatalog.slice(0, 3));
        setNewArrivals(localCatalog.slice(0, 5));
        setCatalogReady(true);
      } catch (err) {
        console.warn("Failed to load products from DB, using fallback:", err);
        setFeaturedProducts(localCatalog.slice(0, 3));
        setNewArrivals(localCatalog.slice(0, 5));
        setCatalogReady(true);
      }
    };

    loadAllProducts();
  }, [localCatalog]);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeLeft((prev) => {
        let { days, hours, minutes, seconds } = prev;

        if (seconds > 0) {
          seconds -= 1;
        } else {
          seconds = 59;
          if (minutes > 0) {
            minutes -= 1;
          } else {
            minutes = 59;
            if (hours > 0) {
              hours -= 1;
            } else {
              hours = 23;
              if (days > 0) {
                days -= 1;
              }
            }
          }
        }

        return { days, hours, minutes, seconds };
      });
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    if (!location.hash) {
      return;
    }

    const targetId = location.hash.replace("#", "");

    requestAnimationFrame(() => {
      document.getElementById(targetId)?.scrollIntoView({
        behavior: "smooth",
        block: "start",
      });
    });
  }, [location.hash]);

  const formatNum = (num) => num.toString().padStart(2, "0");
  const offerProduct = useMemo(() => {
    if (!newArrivals.length) return null;

    return (
      newArrivals.find((item) => {
        const price = Number(item?.price || 0);
        return price >= 80000 && price <= 100000;
      }) || newArrivals[0]
    );
  }, [newArrivals]);
  const offerBasePrice = Number(offerProduct?.price || 0);
  const offerDiscountPercent = 30;
  const offerSalePrice = Math.round(
    offerBasePrice * (1 - offerDiscountPercent / 100)
  );

  return (
    <div className="home-page-shell">
      <section className="hero-stage" id="home">
        <video className="hero-video" autoPlay muted loop playsInline>
          <source src={bannerVideo} type="video/mp4" />
        </video>
        <div className="hero-overlay" />

        <div className="hero-stage-content page">
          <div className="hero-copy-block">
            <h1>
             Time is Yours <span>Style is Your Signature</span>
            </h1>
            <p>
              Discover our exclusive collection of handcrafted timepieces that
              embody precision, luxury, and timeless style.
            </p>
          </div>

          <div className="hero-featured-row">
            {!catalogReady
              ? Array.from({ length: 3 }).map((_, index) => (
                  <article
                    key={index}
                    className={`hero-watch-card hero-watch-card-${index + 1}`}
                    aria-label="Loading featured watch"
                  >
                    <div
                      className="hero-watch-frame"
                      style={{
                        background: "rgba(255,255,255,0.08)",
                        borderRadius: "22px",
                        height: "220px",
                      }}
                    />
                    <span>Loading...</span>
                  </article>
                ))
              : featuredProducts.map((product, index) => (
                  <article
                    key={product._id || index}
                    className={`hero-watch-card hero-watch-card-${index + 1}`}
                  >
                    <div className="hero-watch-frame">
                      <img
                        src={getPrimaryImage(product)}
                        alt={product.name}
                        onError={handleImageError}
                      />
                    </div>
                    <span>
                      {index === 1
                        ? "Limited Edition"
                        : index === 0
                        ? "Classic Heritage"
                        : "Modern Precision"}
                    </span>
                  </article>
                ))}
          </div>
        </div>
      </section>

      <main className="home-sections">
        <section className="section-block page" id="brands">
          <div className="section-heading centered">
            <h2>
              Premium Watch <span>Brands</span>
            </h2>
            <p>
              Discover the world&apos;s most prestigious watchmakers curated picks
              for every style.
            </p>
          </div>
          <div className="brand-grid">
            {brandList.map((brand) => (
              <BrandCard key={brand.id} brand={brand} />
            ))}
          </div>
        </section>

        <section className="section-block page" id="arrivals">
          <div className="section-heading split">
            <div>
              <h3>NEW ARRIVALS</h3>
              <p>Discover our latest collection</p>
            </div>
          </div>

          <div className="arrival-strip">
            {!catalogReady
              ? Array.from({ length: 5 }).map((_, index) => (
                  <article className="arrival-card" key={index} aria-label="Loading arrival">
                    <div
                      style={{
                        height: 180,
                        borderRadius: 16,
                        background: "#f1f1f1",
                      }}
                    />
                    <h4 style={{ opacity: 0.6 }}>Loading...</h4>
                    <p style={{ opacity: 0.5 }}>Please wait</p>
                  </article>
                ))
              : newArrivals.map((watch, index) => (
                  <article className="arrival-card" key={watch._id || index}>
                    <img
                      src={getPrimaryImage(watch)}
                      alt={watch.name}
                      onError={handleImageError}
                    />
                    <h4>{watch.name}</h4>
                    <p>{formatPrice(watch.price)}</p>
                  </article>
                ))}
          </div>
        </section>

        <section className="section-block page" id="offer">
          <div className="offer-banner">
            <div className="offer-copy">
              <span className="offer-kicker">Limited Time Offer</span>
              <h2>Premium Luxury Watches Collection</h2>
              <p>
                Discover our exclusive selection of premium timepieces with
                special discounts up to 30% off. Elevate your style with
                precision craftsmanship.
              </p>

              <div className="offer-countdown">
                <div>
                  <strong>{formatNum(timeLeft.days)}</strong>
                  <span>Days</span>
                </div>
                <div>
                  <strong>{formatNum(timeLeft.hours)}</strong>
                  <span>Hours</span>
                </div>
                <div>
                  <strong>{formatNum(timeLeft.minutes)}</strong>
                  <span>Minutes</span>
                </div>
                <div>
                  <strong>{formatNum(timeLeft.seconds)}</strong>
                  <span>Seconds</span>
                </div>
              </div>

              <div className="offer-perks">
                <span>Free Shipping</span>
                <span>2-Year Warranty</span>
                <span>30-Day Returns</span>
              </div>
            </div>

            <div className="offer-visual">
              {offerProduct && (
                <img
                  src={getPrimaryImage(offerProduct)}
                  alt={offerProduct.name}
                  onError={handleImageError}
                />
              )}
              <div className="offer-price-tag">
                <small>{formatPrice(offerBasePrice)}</small>
                <strong>{formatPrice(offerSalePrice)}</strong>
                <span>Save {offerDiscountPercent}%</span>
              </div>
            </div>
          </div>
        </section>

        <section className="section-block page" id="story">
          <div className="section-heading centered">
            <h2>THE WATCH JOURNAL</h2>
          </div>

          <div className="journal-grid">
            {journalEntries.map((entry) => (
              <article className="journal-card" key={entry.id}>
                <div className="journal-image-wrap">
                  <img src={entry.image} alt={entry.quote} />
                </div>
                <div className="journal-copy">
                  <h4>{entry.quote}</h4>
                  <small>{entry.meta}</small>
                  <p>{entry.text}</p>
                </div>
              </article>
            ))}
          </div>
        </section>
      </main>
    </div>
  );
}
