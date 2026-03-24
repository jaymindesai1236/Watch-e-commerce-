const mongoose = require("mongoose");
const Product = require("../models/Product");
const Review = require("../models/Review");
const Category = require("../models/Category");

const isObjectId = (value) => mongoose.Types.ObjectId.isValid(value);

const resolveCategory = async (categoryValue) => {
  if (!categoryValue) return null;

  if (isObjectId(categoryValue)) {
    return Category.findById(categoryValue);
  }

  return Category.findOne({
    name: { $regex: new RegExp(`^${String(categoryValue).trim()}$`, "i") },
  });
};

const getImages = (body) => {
  if (Array.isArray(body.images)) {
    return body.images.filter(Boolean);
  }

  if (typeof body.images === "string" && body.images.trim()) {
    return body.images
      .split(",")
      .map((item) => item.trim())
      .filter(Boolean);
  }

  if (body.imageUrl) return [String(body.imageUrl).trim()];
  return [];
};

const normalizeImagePath = (image) => {
  if (!image || typeof image !== "string") return "";
  const normalized = image.trim().replace(/\\/g, "/");

  const uploadsMatch = normalized.match(/\/uploads\/([^/?#]+)$/i);
  if (uploadsMatch) {
    return `/uploads/${uploadsMatch[1]}`;
  }

  if (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("data:") ||
    normalized.startsWith("/uploads/") ||
    normalized.startsWith("/frontend-assets/")
  ) {
    return normalized;
  }

  if (normalized.startsWith("uploads/")) {
    return `/${normalized}`;
  }

  return normalized.startsWith("/") ? normalized : `/uploads/${normalized}`;
};

const productListResponse = (product) => {
  const images = (product.images || []).map(normalizeImagePath);

  return {
    _id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    brand: product.brand,
    category: product.category?.name || "",
    stock: product.stock,
    images,
    imageUrl: images[0] || "",
    rating: product.rating || 0,
    numReviews: product.numReviews || 0,
    seller: product.seller?.name || "",
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
};

const productDetailsResponse = (product, reviews) => {
  const images = (product.images || []).map(normalizeImagePath);

  return {
    _id: product._id,
    name: product.name,
    description: product.description,
    price: product.price,
    brand: product.brand,
    category: product.category
      ? { _id: product.category._id, name: product.category.name }
      : null,
    stock: product.stock,
    images,
    imageUrl: images[0] || "",
    rating: product.rating || 0,
    numReviews: product.numReviews || 0,
    seller: product.seller
      ? {
          _id: product.seller._id,
          name: product.seller.name,
          email: product.seller.email,
        }
      : null,
    reviews: (reviews || []).map((review) => ({
      _id: review._id,
      user: review.user?._id || review.user,
      name: review.user?.name || "Customer",
      rating: review.rating,
      comment: review.comment,
      createdAt: review.createdAt,
    })),
    createdAt: product.createdAt,
    updatedAt: product.updatedAt,
  };
};

const refreshRating = async (productId) => {
  const reviews = await Review.find({ product: productId });
  const total = reviews.reduce((sum, review) => sum + review.rating, 0);
  const average = reviews.length ? Number((total / reviews.length).toFixed(1)) : 0;

  await Product.findByIdAndUpdate(productId, {
    rating: average,
    numReviews: reviews.length,
  });
};

const getProducts = async (req, res) => {
  try {
    const filter = { isActive: true };

    if (req.query.brand) {
      filter.brand = { $regex: new RegExp(req.query.brand, "i") };
    }

    if (req.query.seller && isObjectId(req.query.seller)) {
      filter.seller = req.query.seller;
    }

    const searchTerm = req.query.search || req.query.keyword;
    if (searchTerm) {
      filter.$or = [
        { name: { $regex: new RegExp(searchTerm, "i") } },
        { description: { $regex: new RegExp(searchTerm, "i") } },
        { brand: { $regex: new RegExp(searchTerm, "i") } },
      ];
    }

    if (req.query.category) {
      const category = await resolveCategory(req.query.category);
      if (category) filter.category = category._id;
    }

    if (req.query.minPrice || req.query.maxPrice) {
      filter.price = {};
      if (req.query.minPrice) filter.price.$gte = Number(req.query.minPrice);
      if (req.query.maxPrice) filter.price.$lte = Number(req.query.maxPrice);
    }

    const products = await Product.find(filter)
      .populate("category", "name")
      .populate("seller", "name email")
      .sort({ createdAt: -1 });

    return res.json(products.map(productListResponse));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load products." });
  }
};

const getProductById = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found." });
    }

    const product = await Product.findById(req.params.id)
      .populate("category", "name")
      .populate("seller", "name email");

    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found." });
    }

    const reviews = await Review.find({ product: product._id })
      .populate("user", "name")
      .sort({ createdAt: -1 });

    return res.json(productDetailsResponse(product, reviews));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load product." });
  }
};

const createProduct = async (req, res) => {
  try {
    const { name, description, price, brand, stock } = req.body;
    const images = getImages(req.body);

    if (!name || !description || price === undefined || !brand || !req.body.category) {
      return res.status(400).json({
        message: "Name, description, price, brand, and category are required.",
      });
    }

    if (!images.length) {
      return res.status(400).json({ message: "At least one product image is required." });
    }

    const category = await resolveCategory(req.body.category);
    if (!category) {
      return res.status(404).json({ message: "Category not found." });
    }

    const product = await Product.create({
      name: name.trim(),
      description: description.trim(),
      price: Number(price),
      brand: brand.trim(),
      category: category._id,
      stock: Number(stock || 0),
      images,
      seller: req.user._id,
    });

    const createdProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("seller", "name email");

    return res.status(201).json(productDetailsResponse(createdProduct, []));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to create product." });
  }
};

const updateProduct = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found." });
    }

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found." });
    }

    if (req.user.role === "seller" && String(product.seller) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can update only your own products." });
    }

    if (req.body.category) {
      const category = await resolveCategory(req.body.category);
      if (!category) {
        return res.status(404).json({ message: "Category not found." });
      }
      product.category = category._id;
    }

    const images = getImages(req.body);
    if (req.body.name !== undefined) product.name = String(req.body.name).trim();
    if (req.body.description !== undefined) {
      product.description = String(req.body.description).trim();
    }
    if (req.body.price !== undefined) product.price = Number(req.body.price);
    if (req.body.brand !== undefined) product.brand = String(req.body.brand).trim();
    if (req.body.stock !== undefined) product.stock = Number(req.body.stock);
    if (images.length) product.images = images;

    await product.save();

    const updatedProduct = await Product.findById(product._id)
      .populate("category", "name")
      .populate("seller", "name email");
    const reviews = await Review.find({ product: product._id }).populate("user", "name");

    return res.json(productDetailsResponse(updatedProduct, reviews));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update product." });
  }
};

const deleteProduct = async (req, res) => {
  try {
    if (!isObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found." });
    }

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found." });
    }

    if (req.user.role === "seller" && String(product.seller) !== String(req.user._id)) {
      return res.status(403).json({ message: "You can delete only your own products." });
    }

    product.isActive = false;
    await product.save();

    return res.json({ success: true, message: "Product deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to delete product." });
  }
};

const createProductReview = async (req, res) => {
  try {
    if (req.user.role !== "customer") {
      return res.status(403).json({ message: "Only customers can post reviews." });
    }

    if (!isObjectId(req.params.id)) {
      return res.status(404).json({ message: "Product not found." });
    }

    const product = await Product.findById(req.params.id);
    if (!product || !product.isActive) {
      return res.status(404).json({ message: "Product not found." });
    }

    const rating = Number(req.body.rating);
    const comment = String(req.body.comment || "").trim();

    if (!rating || rating < 1 || rating > 5 || !comment) {
      return res.status(400).json({ message: "Valid rating and comment are required." });
    }

    const existingReview = await Review.findOne({
      user: req.user._id,
      product: product._id,
    });
    if (existingReview) {
      return res.status(400).json({ message: "You have already reviewed this product." });
    }

    await Review.create({
      user: req.user._id,
      product: product._id,
      rating,
      comment,
    });

    await refreshRating(product._id);
    return res.status(201).json({ success: true, message: "Review added successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to add review." });
  }
};

module.exports = {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
};
