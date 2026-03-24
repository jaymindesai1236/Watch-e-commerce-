import { Link, useLocation, useNavigate } from "react-router-dom";
import { useCart } from "../context/CartContext";
import { useAuth } from "../context/AuthContext";
import BR1 from "../assets/BR1.png";
import { resolveMediaUrl } from "../utils/media";

export default function ProductCard({ product }) {
  const { addToCart } = useCart();
  const { user } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const image = resolveMediaUrl(product.images?.[0] || product.imageUrl || product.image || "") || BR1;

  return (
    <div className="product-card">
      <Link to={`/product/${product._id}`}>
        <img
          src={image}
          alt={product.name}
          className="product-image"
          onError={(event) => {
            if (event.currentTarget.src !== BR1) {
              event.currentTarget.src = BR1;
            }
          }}
        />
      </Link>

      <h3>{product.name}</h3>
      <p>{product.description}</p>
      <strong>₹{product.price.toLocaleString()}</strong>

      <div className="row gap" style={{ marginTop: 12 }}>
        <Link className="btn alt" to={`/product/${product._id}`}>
          View
        </Link>
        <button
          type="button"
          className="btn"
          onClick={() => {
            if (!user) {
              navigate(
                `/login?redirect=${encodeURIComponent(location.pathname + location.search)}`
              );
              return;
            }

            addToCart(product);
          }}
        >
          Add
        </button>
      </div>
    </div>
  );
}
