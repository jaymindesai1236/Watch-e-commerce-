const express = require("express");
const {
  getProducts,
  getProductById,
  createProduct,
  updateProduct,
  deleteProduct,
  createProductReview,
} = require("../controllers/productController");
const {
  protect,
  authorize,
  ensureSellerApproved,
} = require("../middlewares/authMiddleware");

const router = express.Router();

router.get("/", getProducts);
router.get("/:id", getProductById);
router.post(
  "/",
  protect,
  authorize("seller", "admin"),
  ensureSellerApproved,
  createProduct
);
router.put(
  "/:id",
  protect,
  authorize("seller", "admin"),
  ensureSellerApproved,
  updateProduct
);
router.delete(
  "/:id",
  protect,
  authorize("seller", "admin"),
  ensureSellerApproved,
  deleteProduct
);
router.post("/:id/reviews", protect, createProductReview);

module.exports = router;
