const express = require("express");
const {
  createOrder,
  getMyOrders,
  getOrderById,
  updateOrderStatus,
  updatePaymentStatus,
} = require("../controllers/orderController");
const {
  protect,
  authorize,
  ensureSellerApproved,
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.post("/", protect, authorize("customer"), createOrder);
router.get("/my", protect, getMyOrders);
router.get("/:id", protect, getOrderById);
router.put(
  "/:id/status",
  protect,
  authorize("seller", "admin"),
  ensureSellerApproved,
  updateOrderStatus
);
router.put("/:id/payment", protect, updatePaymentStatus);

module.exports = router;
