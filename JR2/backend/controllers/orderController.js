const mongoose = require("mongoose");
const Order = require("../models/Order");
const Product = require("../models/Product");
const Cart = require("../models/Cart");

const ORDER_STATUSES = ["Pending", "Processing", "Shipped", "Delivered"];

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

const calculateOrderStatus = (items) => {
  if (!items.length) return "Pending";
  if (items.every((item) => item.status === "Delivered")) return "Delivered";
  if (items.some((item) => item.status === "Shipped")) return "Shipped";
  if (items.some((item) => item.status === "Processing")) return "Processing";
  return "Pending";
};

const serializeOrder = (order) => ({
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
    subtotal: Number(item.price || 0) * Number(item.quantity || 0),
    status: item.status,
  })),
  itemCount: (order.products || []).reduce(
    (sum, item) => sum + Number(item.quantity || 0),
    0
  ),
  previewImages: (order.products || [])
    .map((item) => normalizeImagePath(item.image))
    .filter(Boolean)
    .slice(0, 3),
  totalAmount: order.totalAmount,
  shippingAddress: order.shippingAddress,
  status: order.status,
  paymentMethod: order.paymentMethod,
  paymentStatus: order.paymentStatus,
  paymentReference: order.paymentReference,
  createdAt: order.createdAt,
  updatedAt: order.updatedAt,
});

const createOrder = async (req, res) => {
  try {
    const orderItems = Array.isArray(req.body.orderItems) ? req.body.orderItems : [];
    const shippingAddress = req.body.shippingAddress || {};
    const paymentMethod = req.body.paymentMethod || "Simulated Payment";

    if (!orderItems.length) {
      return res.status(400).json({ message: "No order items were provided." });
    }

    const requiredAddressFields = ["street", "city", "state", "zip"];
    const missingField = requiredAddressFields.find(
      (field) => !String(shippingAddress[field] || "").trim()
    );
    if (missingField) {
      return res.status(400).json({
        message: `Shipping address field "${missingField}" is required.`,
      });
    }

    const processedItems = [];

    for (const item of orderItems) {
      const quantity = Number(item.quantity || item.qty || 1);
      if (quantity < 1) {
        return res.status(400).json({ message: "Item quantity must be at least 1." });
      }

      if (item.product && mongoose.Types.ObjectId.isValid(item.product)) {
        const product = await Product.findById(item.product);
        if (!product || !product.isActive) {
          return res
            .status(404)
            .json({ message: `Product not found for item ${item.name || item.product}.` });
        }

        if (product.stock < quantity) {
          return res.status(400).json({ message: `Insufficient stock for ${product.name}.` });
        }

        product.stock -= quantity;
        await product.save();

        processedItems.push({
          product: product._id,
          seller: product.seller,
          externalProductId: null,
          name: product.name,
          image: product.images[0] || item.image || "",
          quantity,
          price: product.price,
          status: "Pending",
        });
      } else {
        processedItems.push({
          product: null,
          seller: null,
          externalProductId: String(item.product || item._id || ""),
          name: String(item.name || "Premium Timepiece").trim(),
          image: item.image || "",
          quantity,
          price: Number(item.price || 0),
          status: "Pending",
        });
      }
    }

    const totalAmount = processedItems.reduce(
      (sum, item) => sum + item.price * item.quantity,
      0
    );

    const order = await Order.create({
      user: req.user._id,
      products: processedItems,
      totalAmount,
      shippingAddress: {
        street: String(shippingAddress.street).trim(),
        city: String(shippingAddress.city).trim(),
        state: String(shippingAddress.state).trim(),
        zip: String(shippingAddress.zip).trim(),
        country: String(shippingAddress.country || "India").trim(),
      },
      status: "Pending",
      paymentMethod,
      paymentStatus: "Paid",
      paymentReference: `SIM-${Date.now()}`,
      paidAt: new Date(),
    });

    await Cart.findOneAndUpdate(
      { user: req.user._id },
      { $set: { items: [] } },
      { new: true, upsert: true }
    );

    return res.status(201).json(serializeOrder(order));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to create order." });
  }
};

const getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    return res.json(orders.map(serializeOrder));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load orders." });
  }
};

const getOrderById = async (req, res) => {
  try {
    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Order not found." });
    }

    const order = await Order.findById(req.params.id).populate("user", "name email");
    if (!order) return res.status(404).json({ message: "Order not found." });

    const belongsToSeller = order.products.some(
      (item) => item.seller && String(item.seller) === String(req.user._id)
    );

    if (
      req.user.role !== "admin" &&
      String(order.user._id || order.user) !== String(req.user._id) &&
      !belongsToSeller
    ) {
      return res.status(403).json({ message: "You are not allowed to view this order." });
    }

    return res.json(serializeOrder(order));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load order." });
  }
};

const updateOrderStatus = async (req, res) => {
  try {
    const { status } = req.body;

    if (!ORDER_STATUSES.includes(status) || status === "Pending") {
      return res.status(400).json({
        message: "Status must be Processing, Shipped, or Delivered.",
      });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Order not found." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (req.user.role === "seller") {
      const hasOwnItem = order.products.some(
        (item) => item.seller && String(item.seller) === String(req.user._id)
      );

      if (!hasOwnItem) {
        return res.status(403).json({
          message: "You can update only orders related to your products.",
        });
      }

      order.products = order.products.map((item) => {
        if (item.seller && String(item.seller) === String(req.user._id)) {
          item.status = status;
        }
        return item;
      });
    } else {
      order.products = order.products.map((item) => {
        item.status = status;
        return item;
      });
    }

    order.status = calculateOrderStatus(order.products);
    if (order.status === "Delivered") {
      order.deliveredAt = new Date();
    }

    await order.save();
    return res.json(serializeOrder(order));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update status." });
  }
};

const updatePaymentStatus = async (req, res) => {
  try {
    const { paymentStatus } = req.body;
    if (!["Pending", "Paid", "Failed"].includes(paymentStatus)) {
      return res.status(400).json({ message: "Invalid payment status." });
    }

    if (!mongoose.Types.ObjectId.isValid(req.params.id)) {
      return res.status(404).json({ message: "Order not found." });
    }

    const order = await Order.findById(req.params.id);
    if (!order) return res.status(404).json({ message: "Order not found." });

    if (req.user.role !== "admin" && String(order.user) !== String(req.user._id)) {
      return res.status(403).json({ message: "You are not allowed to update this payment." });
    }

    order.paymentStatus = paymentStatus;
    if (paymentStatus === "Paid" && !order.paidAt) {
      order.paidAt = new Date();
    }

    await order.save();
    return res.json(serializeOrder(order));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update payment." });
  }
};

module.exports = {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
  serializeOrder,
};
