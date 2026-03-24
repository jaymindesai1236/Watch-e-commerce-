import brands from "../assets/CategoriesHomedata";
import watchesData from "../assets/Categoriesdata";

export const brandList = brands;

export const flattenCatalog = () =>
  Object.entries(watchesData).flatMap(([slug, items]) =>
    items.map((item) => ({
      _id: `brand-${slug}-${item.id}`,
      name: item.name,
      description: item.desc,
      price: Number(String(item.price).replace(/[^\d]/g, "")),
      images: [item.image],
      brand: slug,
      countInStock: 10,
      isLocal: true,
    }))
  );

export const getBrandProducts = (slug) => watchesData[slug] || [];
