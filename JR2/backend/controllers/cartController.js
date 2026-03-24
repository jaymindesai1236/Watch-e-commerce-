const mongoose = require("mongoose");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

const getOrCreateCart = async (userId) =>
  Cart.findOneAndUpdate(
    { user: userId },
    { $setOnInsert: { user: userId, items: [] } },
    { new: true, upsert: true }
  );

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

const cartResponse = (cart) => {
  const items = (cart?.items || []).map((item) => ({
    _id: item._id,
    product: item.product,
    externalProductId: item.externalProductId,
    name: item.name,
    image: normalizeImagePath(item.image),
    price: item.price,
    quantity: item.quantity,
    seller: item.seller,
    subtotal: item.price * item.quantity,
  }));

  return {
    _id: cart?._id,
    user: cart?.user,
    items,
    totalItems: items.reduce((sum, item) => sum + item.quantity, 0),
    subtotal: items.reduce((sum, item) => sum + item.subtotal, 0),
    updatedAt: cart?.updatedAt,
  };
};

const getMyCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    return res.json(cartResponse(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load cart." });
  }
};

const addItemToCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const quantity = Number(req.body.quantity || 1);

    if (quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1." });
    }

    let itemToAdd;

    if (req.body.product && mongoose.Types.ObjectId.isValid(req.body.product)) {
      const product = await Product.findById(req.body.product);
      if (!product || !product.isActive) {
        return res.status(404).json({ message: "Product not found." });
      }

      itemToAdd = {
        product: product._id,
        externalProductId: null,
        seller: product.seller,
        name: product.name,
        image: product.images[0] || "",
        price: product.price,
        quantity,
      };
    } else {
      itemToAdd = {
        product: null,
        externalProductId: String(req.body.externalProductId || req.body.product || ""),
        seller: null,
        name: String(req.body.name || "Premium Timepiece").trim(),
        image: String(req.body.image || ""),
        price: Number(req.body.price || 0),
        quantity,
      };
    }

    const existingItem = cart.items.find((item) =>
      itemToAdd.product
        ? String(item.product) === String(itemToAdd.product)
        : item.externalProductId === itemToAdd.externalProductId
    );

    if (existingItem) {
      existingItem.quantity += itemToAdd.quantity;
    } else {
      cart.items.push(itemToAdd);
    }

    await cart.save();
    return res.status(201).json(cartResponse(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to add item to cart." });
  }
};

const updateCartItem = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const quantity = Number(req.body.quantity);

    if (!quantity || quantity < 1) {
      return res.status(400).json({ message: "Quantity must be at least 1." });
    }

    const item = cart.items.find(
      (cartItem) =>
        String(cartItem._id) === req.params.itemId ||
        String(cartItem.product) === req.params.itemId ||
        cartItem.externalProductId === req.params.itemId
    );

    if (!item) return res.status(404).json({ message: "Cart item not found." });

    item.quantity = quantity;
    await cart.save();

    return res.json(cartResponse(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update cart item." });
  }
};

const removeCartItem = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    const oldLength = cart.items.length;

    cart.items = cart.items.filter(
      (item) =>
        String(item._id) !== req.params.itemId &&
        String(item.product) !== req.params.itemId &&
        item.externalProductId !== req.params.itemId
    );

    if (cart.items.length === oldLength) {
      return res.status(404).json({ message: "Cart item not found." });
    }

    await cart.save();
    return res.json(cartResponse(cart));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to remove cart item." });
  }
};

const clearCart = async (req, res) => {
  try {
    const cart = await getOrCreateCart(req.user._id);
    cart.items = [];
    await cart.save();

    return res.json({ success: true, message: "Cart cleared successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to clear cart." });
  }
};

module.exports = {
  getMyCart,
  addItemToCart,
  updateCartItem,
  removeCartItem,
  clearCart,
};
