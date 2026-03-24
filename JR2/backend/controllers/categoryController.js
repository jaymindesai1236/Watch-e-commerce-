const Category = require("../models/Category");
const Product = require("../models/Product");

const getCategories = async (req, res) => {
  try {
    const categories = await Category.find().sort({ name: 1 });
    return res.json(categories);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to load categories." });
  }
};

const createCategory = async (req, res) => {
  try {
    const name = String(req.body.name || "").trim();
    if (!name) {
      return res.status(400).json({ message: "Category name is required." });
    }

    const exists = await Category.findOne({
      name: { $regex: new RegExp(`^${name}$`, "i") },
    });
    if (exists) {
      return res.status(400).json({ message: "Category already exists." });
    }

    const category = await Category.create({ name });
    return res.status(201).json(category);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to create category." });
  }
};

const updateCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });

    const name = String(req.body.name || "").trim();
    if (!name) {
      return res.status(400).json({ message: "Category name is required." });
    }

    category.name = name;
    category.slug = undefined;
    await category.save();

    return res.json(category);
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to update category." });
  }
};

const deleteCategory = async (req, res) => {
  try {
    const category = await Category.findById(req.params.id);
    if (!category) return res.status(404).json({ message: "Category not found." });

    const productsUsingCategory = await Product.countDocuments({ category: category._id });
    if (productsUsingCategory > 0) {
      return res.status(400).json({
        message: "Cannot delete a category that is still assigned to products.",
      });
    }

    await category.deleteOne();
    return res.json({ success: true, message: "Category deleted successfully." });
  } catch (error) {
    return res.status(500).json({ message: error.message || "Failed to delete category." });
  }
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
