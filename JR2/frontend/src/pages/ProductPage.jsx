import { useEffect, useState } from "react";
import { Link, useLocation, useNavigate, useParams } from "react-router-dom";
import api from "../api/api";
import watchesData from "../assets/Categoriesdata";
import { WATCHES } from "../assets/dummywdata";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import { resolveMediaUrl } from "../utils/media";
import BR1 from "../assets/BR1.png";

const normalizeImages = (images = []) => images.map(resolveMediaUrl);
const getPrimaryImage = (product) =>
  resolveMediaUrl(product?.images?.[0] || product?.imageUrl || product?.image || "") || BR1;

export default function ProductPage() {
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const { addToCart } = useCart();
  const { user } = useAuth();
  const normalizePrice = (price) => Number(String(price).replace(/[^\d]/g, ""));

  const buildLocalCatalog = () => {
    const catalog = [];

    WATCHES.forEach((watch) => {
      catalog.push({
        ...watch,
        _id: `feature-${watch.id}`,
        images: [watch.img],
        description: watch.desc,
        price: normalizePrice(watch.price),
        brand: watch.name,
        isLocal: true,
      });
    });

    Object.entries(watchesData).forEach(([brand, list]) => {
      list.forEach((watch) => {
        catalog.push({
          ...watch,
          _id: `brand-${brand}-${watch.id}`,
          images: [watch.image],
          description: watch.desc,
          price: normalizePrice(watch.price),
          brand,
          isLocal: true,
        });
      });
    });

    return catalog;
  };

  const [product, setProduct] = useState(null);
  const [loading, setLoading] = useState(true);
  const [rating, setRating] = useState(5);
  const [comment, setComment] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState("");

  const loadProduct = async () => {
    try {
      const { data } = await api.get(`/products/${id}`);
      setProduct({
        ...data,
        images: normalizeImages(
          data.images?.length ? data.images : [data.imageUrl || data.image].filter(Boolean)
        ),
      });
    } catch {
      // Keep local fallback product when backend fetch fails.
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (!id) {
      setLoading(false);
      return;
    }

    const isLocalId = id.startsWith("brand-") || id.startsWith("feature-");

    if (isLocalId) {
      const localProduct = buildLocalCatalog().find((item) => item._id === id);
      setProduct(localProduct || null);
      setLoading(false);
      return;
    }

    loadProduct();
  }, [id]);

  const submitReview = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    setError("");
    try {
      await api.post(`/products/${id}/reviews`, { rating, comment });
      setComment("");
      loadProduct(); // Refresh reviews
    } catch (err) {
      setError(err.response?.data?.message || "Failed to submit review");
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) return <div className="page page-loading">Loading timepiece details...</div>;
  if (!product) return <div className="page">Product not found.</div>;

  return (
    <div className="page">
      <div style={{ margin: "20px 0 10px" }}>
        <button
          type="button"
          className="btn alt"
          onClick={() => {
            if (window.history.length > 1) {
              navigate(-1);
            } else {
              navigate("/watches");
            }
          }}
          style={{ padding: "10px 18px" }}
        >
          ← Back
        </button>
      </div>

      <div className="detail" style={{ marginBottom: '60px' }}>
        <div className="detail-image" style={{ background: '#fff', borderRadius: '24px', padding: '40px', display: 'flex', alignItems: 'center', justifyContent: 'center' }}>
          <img
            src={getPrimaryImage(product)}
            alt={product.name}
            style={{ maxWidth: '100%', maxHeight: '500px', objectFit: 'contain' }}
            onError={(event) => {
              if (event.currentTarget.src !== BR1) {
                event.currentTarget.src = BR1;
              }
            }}
          />
        </div>

        <div style={{ padding: '20px' }}>
          <span style={{ color: '#888', textTransform: 'uppercase', letterSpacing: '2px', fontSize: '0.8rem' }}>
            {product.category?.name || product.brand || 'Luxury Collection'}
          </span>
          <h1 className="serif" style={{ fontSize: '3rem', margin: '10px 0 20px', color: '#1a1a1a' }}>{product.name}</h1>
          
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '20px' }}>
            <div style={{ color: '#f2b444', fontSize: '1.2rem' }}>
              {'★'.repeat(Math.round(product.rating || 0)) + '☆'.repeat(5 - Math.round(product.rating || 0))}
            </div>
            <span style={{ color: '#666', fontSize: '0.9rem' }}>({product.numReviews || 0} reviews)</span>
          </div>

          <p style={{ fontSize: '1.1rem', lineHeight: '1.8', color: '#444', marginBottom: '30px' }}>
            {product.description}
          </p>
          
          <div style={{ marginBottom: '40px' }}>
            <span style={{ fontSize: '0.9rem', color: '#888', display: 'block', marginBottom: '5px' }}>Price</span>
            <h2 style={{ fontSize: '2.5rem', fontWeight: '700', color: '#1a1a1a' }}>₹{product.price.toLocaleString()}</h2>
          </div>

          <button 
            type="button" 
            className="btn" 
            style={{ padding: '18px 48px', fontSize: '1.1rem', width: '100%' }}
            onClick={() => {
              if (!user) {
                navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
                return;
              }
              addToCart(product);
            }}
          >
            Add to Bag
          </button>
          
          <div style={{ marginTop: '30px', borderTop: '1px solid #eee', paddingTop: '20px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px' }}>
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Shipping</strong>
              <span style={{ fontSize: '0.85rem', color: '#666' }}>Complementary Delivery</span>
            </div>
            <div>
              <strong style={{ display: 'block', fontSize: '0.9rem' }}>Stock</strong>
              <span style={{ fontSize: '0.85rem', color: '#10b981' }}>
                Available in Stock
              </span>
            </div>
          </div>
        </div>
      </div>

      <section className="reviews-section" style={{ borderTop: '1px solid #eee', paddingTop: '60px' }}>
        <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 0.8fr', gap: '60px' }}>
          <div>
            <h3 className="serif" style={{ fontSize: '2rem', marginBottom: '30px' }}>Customer Reviews</h3>
            
            {product.reviews?.length === 0 ? (
              <div style={{ padding: '40px', background: '#f9f9f9', borderRadius: '15px', textAlign: 'center', color: '#888' }}>
                Be the first to share your experience with this timepiece.
              </div>
            ) : (
              <div style={{ display: 'grid', gap: '30px' }}>
                {product.reviews?.map((review) => (
                  <div key={review._id || review.createdAt} style={{ paddingBottom: '30px', borderBottom: '1px solid #f0f0f0' }}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '10px' }}>
                      <strong style={{ fontSize: '1.1rem' }}>{review.name}</strong>
                      <span style={{ color: '#888', fontSize: '0.85rem' }}>{new Date(review.createdAt).toLocaleDateString()}</span>
                    </div>
                    <div style={{ color: '#f2b444', marginBottom: '10px' }}>
                      {'★'.repeat(review.rating) + '☆'.repeat(5 - review.rating)}
                    </div>
                    <p style={{ color: '#555', lineHeight: '1.6' }}>{review.comment}</p>
                  </div>
                ))}
              </div>
            )}
          </div>

          <div>
            {user ? (
              <div style={{ background: '#f4f1ea', padding: '40px', borderRadius: '24px' }}>
                <h4 className="serif" style={{ fontSize: '1.6rem', marginBottom: '20px' }}>Write a Review</h4>
                <form onSubmit={submitReview}>
                  <div className="form-group">
                    <label className="form-label">Rating</label>
                    <select 
                      value={rating} 
                      onChange={(e) => setRating(e.target.value)}
                      style={{ width: '100%', padding: '12px', borderRadius: '12px', border: '1px solid #ddd' }}
                    >
                      <option value="5">5 - Excellent</option>
                      <option value="4">4 - Very Good</option>
                      <option value="3">3 - Good</option>
                      <option value="2">2 - Fair</option>
                      <option value="1">1 - Poor</option>
                    </select>
                  </div>
                  <div className="form-group">
                    <label className="form-label">Comment</label>
                    <textarea 
                      rows="5" 
                      value={comment} 
                      onChange={(e) => setComment(e.target.value)}
                      placeholder="Share your thoughts on the craftsmanship..."
                      style={{ width: '100%', padding: '16px', borderRadius: '12px', border: '1px solid #ddd', resize: 'none' }}
                      required
                    ></textarea>
                  </div>
                  {error && <p className="error" style={{ marginBottom: '15px' }}>{error}</p>}
                  <button type="submit" className="btn" style={{ width: '100%' }} disabled={submitting}>
                    {submitting ? 'Submitting...' : 'Post Review'}
                  </button>
                </form>
              </div>
            ) : (
              <div style={{ background: '#f9f9f9', padding: '40px', borderRadius: '24px', textAlign: 'center' }}>
                <p style={{ color: '#666', marginBottom: '20px' }}>Please login to write a review</p>
                <Link to="/login" className="btn alt">Login Now</Link>
              </div>
            )}
          </div>
        </div>
      </section>
    </div>
  );
}
