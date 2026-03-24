import { useMemo } from "react";
import { useParams } from "react-router-dom";
import { getBrandProducts } from "../data/localCatalog";
import ProductCard from "../components/ProductCard";

export default function BrandPage() {
  const { slug } = useParams();

  const products = useMemo(
    () =>
      getBrandProducts(slug).map((item) => ({
        _id: String(item.id),
        name: item.name,
        description: item.desc,
        price: Number(String(item.price).replace(/[^\d]/g, "")),
        images: [item.image],
        countInStock: 10,
      })),
    [slug]
  );

  return (
    <div className="page">
      <h2 className="caps" style={{ marginBottom: 20 }}>
        {slug?.replaceAll("-", " ")}
      </h2>

      <div className="grid product-grid">
        {products.map((product) => (
          <ProductCard key={product._id} product={product} />
        ))}
      </div>
    </div>
  );
}
