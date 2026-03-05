const express = require("express");
const router = express.Router();
const { protect, seller, admin } = require("../middleware/authMiddleware");
const {
  createOrder,
  checkout,
  getMyOrders,
  getBuyerOrders,
  getSellerOrders,
  getAllOrders,
  updateOrderStatus,
  payForOrder,
} = require("../controllers/orderController");

// ------------------- ORDER ROUTES -------------------

// Checkout - Create order from cart
// POST /api/orders/checkout
router.post("/checkout", protect, checkout);

// Buyer routes
// POST /api/orders/   → Create a new order
router.post("/", protect, createOrder);

// GET /api/orders/my-orders  → Get orders for logged-in buyer
router.get("/my-orders", protect, getMyOrders);

// GET /api/orders/buyer → Get all orders for buyer (admin use maybe)
router.get("/buyer", protect, getBuyerOrders);

// Payment simulation
// PUT /api/orders/:id/pay → Mark order as paid
router.put("/:id/pay", protect, payForOrder);

// Seller routes
// GET /api/orders/seller → Orders for seller
router.get("/seller", protect, seller, getSellerOrders);

// Admin routes
// GET /api/orders/ → All orders (admin only)
router.get("/", protect, admin, getAllOrders);

// Update order status (seller/admin)
// PUT /api/orders/:id/status
router.put("/:id/status", protect, updateOrderStatus);

module.exports = router;