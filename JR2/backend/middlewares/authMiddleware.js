const jwt = require("jsonwebtoken");
const User = require("../models/User");

const roleMap = {
  customer: "customer",
  Customer: "customer",
  seller: "seller",
  Seller: "seller",
  admin: "admin",
  Admin: "admin",
};

const roleLabel = {
  customer: "Customer",
  seller: "Seller",
  admin: "Admin",
};

const normalizeRole = (role) => roleMap[role] || "customer";

const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization || "";

    if (!authHeader.startsWith("Bearer ")) {
      return res.status(401).json({ message: "Not authorized. Token is missing." });
    }

    const token = authHeader.split(" ")[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id);

    if (!user) {
      return res.status(401).json({ message: "Not authorized. User no longer exists." });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: "Not authorized. Invalid token." });
  }
};

const authorize = (...roles) => {
  const allowedRoles = roles.map(normalizeRole);

  return (req, res, next) => {
    if (!req.user || !allowedRoles.includes(req.user.role)) {
      const currentRole = roleLabel[req.user?.role] || "User";
      return res.status(403).json({
        message: `${currentRole} is not allowed to access this resource.`,
      });
    }

    next();
  };
};

const ensureSellerApproved = (req, res, next) => {
  if (req.user?.role === "seller" && req.user.approvalStatus !== "approved") {
    return res.status(403).json({
      message: "Seller account is pending admin approval.",
    });
  }

  next();
};

module.exports = { protect, authorize, ensureSellerApproved };
