const User = require("../models/User");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Category = require("../models/Category");

const normalizeRole = (role) => {
  if (role === "Seller" || role === "seller") return "seller";
  if (role === "Admin" || role === "admin") return "admin";
  return "customer";
};

const formatRole = (role) => {
  if (role === "seller") return "Seller";
  if (role === "admin") return "Admin";
  return "Customer";
};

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

const userResponse = (user) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: formatRole(user.role),
  roleKey: user.role,
  approvalStatus: user.approvalStatus,
  isApproved: user.approvalStatus === "approved",
  createdAt: user.createdAt,
});

const orderResponse = (order) => ({
  _id: order._id,
  user: order.user,
  products: (order.products || []).map((item) => ({
    _id: item._id,
    product: item.product,
    seller: item.seller,
    externalProductId: item.externalProductId,
    name: item.name,
    image: normalizeImagePath(item.image),
    quantity: item.quantity,
    price: item.price,
    status: item.status,
  })),
  totalAmount: order.totalAmount,
  shippingAddress: order.shippingAddress,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  paymentReference: order.paymentReference,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const getDashboardStats = async (req, res) => {
  try {
    const [
      totalUsers,
      totalCustomers,
      totalSellers,
      pendingSellers,
      totalProducts,
      totalOrders,
      categoryCount,
      revenueAgg,
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: "customer" }),
      User.countDocuments({ role: "seller", approvalStatus: "approved" }),
      User.countDocuments({ role: "seller", approvalStatus: "pending" }),
      Product.countDocuments({ isActive: true }),
      Order.countDocuments(),
      Category.countDocuments(),
      Order.aggregate([
        { $match: { paymentStatus: "Paid" } },
        { $group: { _id: null, totalRevenue: { $sum: "$totalAmount" } } },
      ]),
    ]);

    return res.json({
      totalUsers,
      totalCustomers,
      totalSellers,
      pendingSellers,
      totalProducts,
      totalOrders,
      categoryCount,
      totalRevenue: revenueAgg[0]?.totalRevenue || 0,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load dashboard stats." });
  }
};

const getUsers = async (req, res) => {
  try {
    const parseInteger = (value, fallback) => {
      const parsed = Number.parseInt(value, 10);
      return Number.isNaN(parsed) ? fallback : parsed;
    };

    const page = Math.max(1, parseInteger(req.query.page, 1));
    const limit = Math.min(100, Math.max(1, parseInteger(req.query.limit, 10)));
    const skip = (page - 1) * limit;

    const roleParam = String(req.query.role || "").toLowerCase();
    const approvalParam = String(req.query.approval || "").toLowerCase();

    const validRoles = new Set(["customer", "seller"]);
    const validApprovals = new Set(["pending", "approved", "rejected"]);

    const filter = {};
    if (validRoles.has(roleParam)) filter.role = roleParam;
    if (validApprovals.has(approvalParam)) filter.approvalStatus = approvalParam;

    const [users, filteredUsers, totalUsers] = await Promise.all([
      User.find(filter).sort({ createdAt: -1 }).skip(skip).limit(limit),
      User.countDocuments(filter),
      User.countDocuments(),
    ]);

    const totalPages = Math.max(1, Math.ceil(filteredUsers / limit));

    return res.json({
      users: users.map((user) => userResponse(user)),
      pagination: {
        page,
        limit,
        totalPages,
        hasNextPage: page < totalPages,
        hasPrevPage: page > 1,
      },
      filters: {
        role: validRoles.has(roleParam) ? roleParam : "all",
        approval: validApprovals.has(approvalParam) ? approvalParam : "all",
      },
      filteredUsers,
      totalUsers,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load users." });
  }
};

const updateUserRole = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    const nextRole = normalizeRole(req.body.role);
    user.role = nextRole;
    user.approvalStatus = nextRole === "seller" ? "pending" : "approved";
    await user.save();

    return res.json(userResponse(user));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update role." });
  }
};

const deleteUser = async (req, res) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });

    if (user.role === "admin" && String(user._id) === String(req.user._id)) {
      return res.status(400).json({ message: "You cannot delete your own admin account." });
    }

    await user.deleteOne();
    return res.json({ success: true, message: "User deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to delete user." });
  }
};

const getOrders = async (req, res) => {
  try {
    const orders = await Order.find()
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json(orders.map(orderResponse));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load orders." });
  }
};

const getTransactions = async (req, res) => {
  try {
    const orders = await Order.find({ paymentStatus: "Paid" })
      .populate("user", "name email")
      .sort({ createdAt: -1 });

    return res.json(
      orders.map((order) => ({
        _id: order._id,
        user: order.user,
        totalAmount: order.totalAmount,
        paymentMethod: order.paymentMethod,
        paymentStatus: order.paymentStatus,
        paymentReference: order.paymentReference,
        paidAt: order.paidAt,
        createdAt: order.createdAt,
      }))
    );
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load transactions." });
  }
};

const getPendingSellers = async (req, res) => {
  try {
    const sellers = await User.find({ role: "seller", approvalStatus: "pending" }).sort({
      createdAt: -1,
    });
    return res.json(sellers.map((seller) => userResponse(seller)));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load pending sellers." });
  }
};

const approveSeller = async (req, res) => {
  try {
    const seller = await User.findById(req.params.id);
    if (!seller || seller.role !== "seller") {
      return res.status(404).json({ message: "Seller not found." });
    }

    seller.approvalStatus = "approved";
    await seller.save();

    return res.json({
      success: true,
      message: "Seller approved successfully.",
      seller: userResponse(seller),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to approve seller." });
  }
};

const rejectSeller = async (req, res) => {
  try {
    const seller = await User.findById(req.params.id);
    if (!seller || seller.role !== "seller") {
      return res.status(404).json({ message: "Seller not found." });
    }

    seller.approvalStatus = "rejected";
    await seller.save();

    return res.json({
      success: true,
      message: "Seller rejected successfully.",
      seller: userResponse(seller),
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to reject seller." });
  }
};

const getRevenueReport = async (req, res) => {
  try {
    const monthly = await Order.aggregate([
      {
        $group: {
          _id: {
            year: { $year: "$createdAt" },
            month: { $month: "$createdAt" },
          },
          totalOrders: { $sum: 1 },
          paidOrders: {
            $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, 1, 0] },
          },
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "Paid"] },
                "$totalAmount",
                0,
              ],
            },
          },
        },
      },
      { $sort: { "_id.year": 1, "_id.month": 1 } },
    ]);

    const monthlyRevenue = monthly.map((entry) => ({
      _id: entry._id,
      totalRevenue: entry.totalRevenue,
      orderCount: entry.paidOrders,
    }));

    const monthlyOrders = monthly.map((entry) => ({
      _id: entry._id,
      totalOrders: entry.totalOrders,
      paidOrders: entry.paidOrders,
    }));

    const topProducts = await Order.aggregate([
      { $match: { paymentStatus: "Paid" } },
      { $unwind: "$products" },
      {
        $group: {
          _id: "$products.name",
          quantitySold: { $sum: "$products.quantity" },
          revenue: {
            $sum: { $multiply: ["$products.quantity", "$products.price"] },
          },
        },
      },
      { $sort: { revenue: -1 } },
      { $limit: 5 },
    ]);

    const totals = await Order.aggregate([
      {
        $group: {
          _id: null,
          totalOrders: { $sum: 1 },
          paidOrders: {
            $sum: { $cond: [{ $eq: ["$paymentStatus", "Paid"] }, 1, 0] },
          },
          totalRevenue: {
            $sum: {
              $cond: [
                { $eq: ["$paymentStatus", "Paid"] },
                "$totalAmount",
                0,
              ],
            },
          },
        },
      },
    ]);

    return res.json({
      summary: {
        totalRevenue: totals[0]?.totalRevenue || 0,
        totalOrders: totals[0]?.paidOrders || 0,
        totalOrdersAll: totals[0]?.totalOrders || 0,
      },
      monthlyRevenue,
      monthlyOrders,
      topProducts,
    });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load revenue report." });
  }
};

module.exports = {
  getDashboardStats,
  getUsers,
  updateUserRole,
  deleteUser,
  getOrders,
  getTransactions,
  getPendingSellers,
  approveSeller,
  rejectSeller,
  getRevenueReport,
};
