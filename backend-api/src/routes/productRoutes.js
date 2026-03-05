const express = require("express");
const router = express.Router();
const { protect, seller, admin } = require("../middleware/authMiddleware");
const parser = require("../middleware/upload");
const {
  createProduct,
  getProducts,
  updateProduct,
  deleteProduct
} = require("../controllers/productController");

// Create product with image upload (seller)
router.post("/", protect, seller, parser.single("image"), createProduct);

// Get all products
router.get("/", getProducts);

// Update product
router.put("/:id", protect, seller, parser.single("image"), updateProduct);

// Delete product
router.delete("/:id", protect, admin, deleteProduct);

module.exports = router;