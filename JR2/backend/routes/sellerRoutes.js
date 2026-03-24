const express = require("express");
const {
  getSellerDashboard,
  getSellerProducts,
  getSellerOrders,
  getSalesReport,
} = require("../controllers/sellerController");
const {
  protect,
  authorize,
  ensureSellerApproved,
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect, authorize("seller", "admin"), ensureSellerApproved);

router.get("/dashboard", getSellerDashboard);
router.get("/products", getSellerProducts);
router.get("/orders", getSellerOrders);
router.get("/reports/sales", getSalesReport);

module.exports = router;
