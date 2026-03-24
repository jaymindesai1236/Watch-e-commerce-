require("dotenv").config();

const app = require("./app");
const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const { categories } = require("./data/seedData");

const PORT = process.env.PORT || 5000;

const ensureUser = async ({ name, email, password, role, approvalStatus }) => {
  const normalizedEmail = email.toLowerCase();
  let user = await User.findOne({ email: normalizedEmail }).select("+password");

  if (!user) {
    user = await User.create({
      name,
      email: normalizedEmail,
      password,
      role,
      approvalStatus,
    });
    return user;
  }

  let changed = false;

  if (user.name !== name) {
    user.name = name;
    changed = true;
  }
  if (user.role !== role) {
    user.role = role;
    changed = true;
  }
  if (user.approvalStatus !== approvalStatus) {
    user.approvalStatus = approvalStatus;
    changed = true;
  }

  const passwordMatches = await user.matchPassword(password);
  if (!passwordMatches) {
    user.password = password;
    changed = true;
  }

  if (changed) await user.save();
  return user;
};

const ensureStartupData = async () => {
  await ensureUser({
    name: process.env.ADMIN_NAME || "Super Admin",
    email: process.env.ADMIN_EMAIL || "admin@chronoelite.com",
    password: process.env.ADMIN_PASSWORD || "Admin@123",
    role: "admin",
    approvalStatus: "approved",
  });

  await ensureUser({
    name: process.env.DEMO_SELLER_NAME || "Luxury Seller",
    email: process.env.DEMO_SELLER_EMAIL || "seller@chronoelite.com",
    password: process.env.DEMO_SELLER_PASSWORD || "Seller@123",
    role: "seller",
    approvalStatus: "approved",
  });

  await ensureUser({
    name: process.env.DEMO_CUSTOMER_NAME || "Premium Customer",
    email: process.env.DEMO_CUSTOMER_EMAIL || "customer@chronoelite.com",
    password: process.env.DEMO_CUSTOMER_PASSWORD || "Customer@123",
    role: "customer",
    approvalStatus: "approved",
  });

  const existingCategories = await Category.find().select("name");
  const existingNames = new Set(existingCategories.map((item) => item.name));
  const missing = categories.filter((name) => !existingNames.has(name));

  if (missing.length) {
    await Category.insertMany(missing.map((name) => ({ name })));
  }
};

const startServer = async () => {
  try {
    await connectDB();
    await ensureStartupData();

    app.listen(PORT, () => {
      console.log(`Server running on http://localhost:${PORT}`);
    });
  } catch (error) {
    console.error(`Failed to start server: ${error.message}`);
    process.exit(1);
  }
};

startServer();
