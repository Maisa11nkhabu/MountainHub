
// Database Indexes
// Run this file to create performance indexes

const mongoose = require("mongoose");

// Import models first to register them
require("../models/User");
require("../models/Product");
require("../models/Order");
require("../models/Cart");
require("../models/Notifications");

const createIndexes = async () => {
  try {
    console.log("\n🔧 Creating database indexes...\n");

    // User indexes
    await mongoose.model("User").createIndexes([
      { email: 1 }, // Unique email for fast lookup
    ]);
    console.log("✅ User indexes created");

    // Product indexes
    await mongoose.model("Product").createIndexes([
      { name: "text", description: "text" }, // Text search
      { price: 1 }, // Price sorting/filtering
      { category: 1 }, // Category filtering
      { seller: 1 }, // Seller products
      { createdAt: -1 }, // Recent products
    ]);
    console.log("✅ Product indexes created");

    // Order indexes
    await mongoose.model("Order").createIndexes([
      { user: 1, createdAt: -1 }, // User's orders
      { status: 1 }, // Filter by status
      { createdAt: -1 }, // Recent orders
    ]);
    console.log("✅ Order indexes created");

    // Cart indexes
    await mongoose.model("Cart").createIndexes([
      { user: 1 }, // User's cart (unique)
    ]);
    console.log("✅ Cart indexes created");

    // Notification indexes
    await mongoose.model("Notification").createIndexes([
      { user: 1, createdAt: -1 }, // User's notifications
      { read: 1 }, // Unread notifications
    ]);
    console.log("✅ Notification indexes created");

    console.log("\n✅ All database indexes created successfully!\n");
  } catch (error) {
    console.error("Error creating indexes:", error);
  }
};

module.exports = createIndexes;

