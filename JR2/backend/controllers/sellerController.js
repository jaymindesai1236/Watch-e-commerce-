const Order = require("../models/Order");
const Product = require("../models/Product");

const normalizeImagePath = (image) => {
  if (!image || typeof image !== "string") return "";
  if (
    image.startsWith("http://") ||
    image.startsWith("https://") ||
    image.startsWith("data:") ||
    image.startsWith("/uploads/") ||
    image.startsWith("/frontend-assets/")
  ) {
    return image;
  }
  return image.startsWith("/") ? image : `/uploads/${image}`;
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

const getSellerDashboard = async (req, res) => {
  try {
    const [products, orders] = await Promise.all([
      Product.find({ seller: req.user._id, isActive: true }).populate("category", "name"),
      Order.find({ "products.seller": req.user._id }).sort({ createdAt: -1 }),
    ]);

    const totalRevenue = orders.reduce((sum, order) => {
      const sellerItems = order.products.filter(
        (item) => item.seller && String(item.seller) === String(req.user._id)
      );
      const sellerSubtotal = sellerItems.reduce(
        (subSum, item) => subSum + item.price * item.quantity,
        0
      );
      return sum + sellerSubtotal;
    }, 0);

    return res.json({
      totalProducts: products.length,
      lowStockProducts: products.filter((item) => item.stock <= 5).length,
      totalOrders: orders.length,
      totalRevenue,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load dashboard." });
  }
};

const getSellerProducts = async (req, res) => {
  try {
    const products = await Product.find({ seller: req.user._id, isActive: true })
      .populate("category", "name")
      .sort({ createdAt: -1 });

    return res.json(products.map(productListResponse));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load products." });
  }
};

const getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "products.seller": req.user._id })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    const formatted = orders.map((order) => {
      const sellerItems = order.products.filter(
        (item) => item.seller && String(item.seller) === String(req.user._id)
      );

      return {
        _id: order._id,
        user: order.user,
        products: sellerItems,
        shippingAddress: order.shippingAddress,
        status: order.status,
        paymentStatus: order.paymentStatus,
        sellerSubtotal: sellerItems.reduce(
          (sum, item) => sum + item.price * item.quantity,
          0
        ),
        createdAt: order.createdAt,
        updatedAt: order.updatedAt,
      };
    });

    return res.json(formatted);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load orders." });
  }
};

const getSalesReport = async (req, res) => {
  try {
    const orders = await Order.find({
      "products.seller": req.user._id,
      paymentStatus: "Paid",
    });

    const summary = { totalRevenue: 0, totalItemsSold: 0 };
    const monthlyMap = new Map();
    const topProductsMap = new Map();

    orders.forEach((order) => {
      const monthKey = `${order.createdAt.getFullYear()}-${String(
        order.createdAt.getMonth() + 1
      ).padStart(2, "0")}`;

      const sellerItems = order.products.filter(
        (item) => item.seller && String(item.seller) === String(req.user._id)
      );

      sellerItems.forEach((item) => {
        const revenue = item.price * item.quantity;
        summary.totalRevenue += revenue;
        summary.totalItemsSold += item.quantity;

        monthlyMap.set(monthKey, (monthlyMap.get(monthKey) || 0) + revenue);

        const existing = topProductsMap.get(item.name) || {
          name: item.name,
          quantitySold: 0,
          revenue: 0,
        };
        existing.quantitySold += item.quantity;
        existing.revenue += revenue;
        topProductsMap.set(item.name, existing);
      });
    });

    return res.json({
      summary,
      monthlySales: Array.from(monthlyMap.entries()).map(([month, revenue]) => ({
        month,
        revenue,
      })),
      topProducts: Array.from(topProductsMap.values()).sort(
        (a, b) => b.revenue - a.revenue
      ),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load sales report." });
  }
};

module.exports = {
  getSellerDashboard,
  getSellerProducts,
  getSellerOrders,
  getSalesReport,
};
