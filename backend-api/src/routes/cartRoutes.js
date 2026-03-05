const express = require("express");
const router = express.Router();
const { protect } = require("../middleware/authMiddleware");
const {
  getCart,
  addToCart,
  removeFromCart,
  updateCartItemQuantity,
  clearCart,
  checkout
} = require("../controllers/cartController");

// Get cart
router.get("/", protect, getCart);

// Add to cart
router.post("/add", protect, addToCart);

// Remove from cart
router.post("/remove", protect, removeFromCart);

// Update item quantity
router.put("/update", protect, updateCartItemQuantity);

// Clear cart
router.delete("/clear", protect, clearCart);

// Checkout - Create orders from cart
router.post("/checkout", protect, checkout);

module.exports = router;

