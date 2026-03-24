const express = require("express");
const {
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
} = require("../controllers/adminController");
const { protect, authorize } = require("../middlewares/authMiddleware");

const router = express.Router();

router.use(protect, authorize("admin"));

router.get("/stats", getDashboardStats);
router.get("/users", getUsers);
router.put("/users/:id/role", updateUserRole);
router.delete("/users/:id", deleteUser);
router.get("/orders", getOrders);
router.get("/transactions", getTransactions);
router.get("/sellers/pending", getPendingSellers);
router.put("/sellers/:id/approve", approveSeller);
router.put("/sellers/:id/reject", rejectSeller);
router.get("/reports/revenue", getRevenueReport);

module.exports = router;
