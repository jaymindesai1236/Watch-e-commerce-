const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "30d" });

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

const userResponse = (user, token = null) => ({
  _id: user._id,
  name: user.name,
  email: user.email,
  role: formatRole(user.role),
  roleKey: user.role,
  approvalStatus: user.approvalStatus,
  isApproved: user.approvalStatus === "approved",
  createdAt: user.createdAt,
  ...(token ? { token } : {}),
});

const register = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    const role = normalizeRole(req.body.role);

    if (!name || !email || !password) {
      return res.status(400).json({ message: "Name, email, and password are required." });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ message: "User already exists with this email." });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase(),
      password,
      role,
      approvalStatus: role === "seller" ? "pending" : "approved",
    });

    if (role === "seller") {
      return res.status(201).json({
        ...userResponse(user),
        message: "Seller registration submitted for admin approval.",
      });
    }

    const token = generateToken(user._id);
    return res.status(201).json(userResponse(user, token));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Registration failed." });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required." });
    }

    const user = await User.findOne({ email: email.toLowerCase() }).select("+password");
    if (!user || !(await user.matchPassword(password))) {
      return res.status(401).json({ message: "Invalid email or password." });
    }

    if (user.role === "seller" && user.approvalStatus !== "approved") {
      return res.status(403).json({ message: "Seller account is pending admin approval." });
    }

    const token = generateToken(user._id);
    return res.json(userResponse(user, token));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Login failed." });
  }
};

const getProfile = async (req, res) => {
  try {
    return res.json(userResponse(req.user));
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load profile." });
  }
};

module.exports = {
  register,
  login,
  getProfile,
};
