require("dotenv").config();

const connectDB = require("./config/db");
const User = require("./models/User");
const Category = require("./models/Category");
const Product = require("./models/Product");
const Order = require("./models/Order");
const Review = require("./models/Review");
const Cart = require("./models/Cart");
const { categories, products } = require("./data/seedData");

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

const ensureDefaultAccounts = async () => {
  const admin = await ensureUser({
    name: process.env.ADMIN_NAME || "Super Admin",
    email: process.env.ADMIN_EMAIL || "admin@chronoelite.com",
    password: process.env.ADMIN_PASSWORD || "Admin@123",
    role: "admin",
    approvalStatus: "approved",
  });

  const seller = await ensureUser({
    name: process.env.DEMO_SELLER_NAME || "Luxury Seller",
    email: process.env.DEMO_SELLER_EMAIL || "seller@chronoelite.com",
    password: process.env.DEMO_SELLER_PASSWORD || "Seller@123",
    role: "seller",
    approvalStatus: "approved",
  });

  const customer = await ensureUser({
    name: process.env.DEMO_CUSTOMER_NAME || "Premium Customer",
    email: process.env.DEMO_CUSTOMER_EMAIL || "customer@chronoelite.com",
    password: process.env.DEMO_CUSTOMER_PASSWORD || "Customer@123",
    role: "customer",
    approvalStatus: "approved",
  });

  return { admin, seller, customer };
};

const seed = async () => {
  try {
    await connectDB();

    await Promise.all([
      Review.deleteMany(),
      Order.deleteMany(),
      Cart.deleteMany(),
      Product.deleteMany(),
      Category.deleteMany(),
      User.deleteMany({ role: { $ne: "admin" } }),
    ]);

    const { admin, seller } = await ensureDefaultAccounts();

    await User.create({
      name: "Pending Seller",
      email: "pending-seller@chronoelite.com",
      password: "Seller@123",
      role: "seller",
      approvalStatus: "pending",
    });

    const customer = await User.findOne({
      email: (process.env.DEMO_CUSTOMER_EMAIL || "customer@chronoelite.com").toLowerCase(),
    });

    const createdCategories = await Category.insertMany(
      categories.map((name) => ({ name }))
    );

    const categoryMap = createdCategories.reduce((acc, category) => {
      acc[category.name] = category._id;
      return acc;
    }, {});

    const createdProducts = await Product.insertMany(
      products.map((product) => ({
        ...product,
        category: categoryMap[product.category],
        seller: seller._id,
      }))
    );

    await Cart.create({
      user: customer._id,
      items: createdProducts.slice(0, 2).map((product, index) => ({
        product: product._id,
        seller: seller._id,
        name: product.name,
        image: product.images[0],
        price: product.price,
        quantity: index + 1,
      })),
    });

    console.log("Seed completed successfully.");
    console.log(`Admin: ${admin.email} / ${process.env.ADMIN_PASSWORD || "Admin@123"}`);
    console.log("Seller: seller@chronoelite.com / Seller@123");
    console.log("Customer: customer@chronoelite.com / Customer@123");
    process.exit(0);
  } catch (error) {
    console.error(`Seed failed: ${error.message}`);
    process.exit(1);
  }
};

seed();
