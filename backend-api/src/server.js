require("dotenv").config({ path: __dirname + "/../.env" });

// 1. Validate environment variables FIRST
const validateEnv = require("./config/validateEnv");
validateEnv();

const express = require("express");
const cors = require("cors");
const connectDB = require("./config/db");
const app = express();

// 2. Import security middleware
const {
  helmetMiddleware,
  limiter,
  mongoSanitizeMiddleware,
  xssMiddleware,
} = require("./middleware/security");

// 3. Import error handlers
const { notFound, errorHandler } = require("./middleware/errorHandler");

// 4. Import database indexes
const createIndexes = require("./config/dbIndexes");

// Webhook MUST come before express.json() - Stripe requires raw body
app.use(
  "/api/webhook",
  express.raw({ type: "application/json" }),
  require("./controllers/webhookController").stripeWebhook
);

// Connect to database
connectDB();

// Create database indexes
createIndexes();

// Security Middleware (order matters!)
app.use(helmetMiddleware); // HTTP security headers
app.use(cors()); // Cross-origin resource sharing
app.use(mongoSanitizeMiddleware); // Prevent NoSQL injection
app.use(xssMiddleware); // Prevent XSS attacks

// Rate limiting - Apply to all routes
app.use("/api", limiter);

// Body parser - for non-webhook routes
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Routes
app.use("/api/users", require("./routes/userRoutes"));
app.use("/api/orders", require("./routes/orderRoutes"));
app.use("/api/products", require("./routes/productRoutes"));
app.use("/api/cart", require("./routes/cartRoutes"));

// Health check route
app.get("/api/health", (req, res) => {
  res.json({
    status: "ok",
    timestamp: new Date().toISOString(),
    uptime: process.uptime(),
  });
});

// Test route
app.get("/", (req, res) =>
  res.send(`
  <html>
    <body>
      <h1>MountainHub API 🚀</h1>
      <p>Server is running!</p>
      <p>API Base: <a href="/api">/api</a></p>
      <p>Health: <a href="/api/health">/api/health</a></p>
    </body>
  </html>
`)
);

// Error Handling Middleware (must be last)
app.use(notFound);
app.use(errorHandler);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () =>
  console.log(`
╔══════════════════════════════════════════════════════════════╗
║                      🚀 MountainHub API                       ║
╠══════════════════════════════════════════════════════════════╣
║  Server running on port: ${PORT}                              ║
║  Environment: ${process.env.NODE_ENV || "development"}                               ║
║  API Endpoint: http://localhost:${PORT}/api                     ║
╚══════════════════════════════════════════════════════════════╝
`)
);

module.exports = app;
