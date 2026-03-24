import { Link } from "react-router-dom";

export default function BrandCard({ brand }) {
  return (
    <Link to={`/brands/${brand.slug}`} className="brand-showcase-card">
      <div className="brand-showcase-media">
        <img src={brand.image} alt={brand.name} className="brand-showcase-image" />
      </div>
      <div className="brand-showcase-title">{brand.name}</div>
    </Link>
  );
}
