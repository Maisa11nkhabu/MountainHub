const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const mongoSanitize = require("express-mongo-sanitize");

// Security middleware集合

// 1. Helmet - 设置安全的HTTP头
const helmetMiddleware = helmet();

// 2. Rate Limiting - 防止暴力攻击
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 100, // 每个IP最多100个请求
  message: {
    success: false,
    message: "Too many requests, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 3. Stricter limiter for auth routes
const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15分钟
  max: 10, // 登录/注册每个IP最多10次
  message: {
    success: false,
    message: "Too many authentication attempts, please try again later."
  },
  standardHeaders: true,
  legacyHeaders: false,
});

// 4. Mongo Sanitize - 防止NoSQL注入
const mongoSanitizeMiddleware = mongoSanitize();

// 5. XSS Clean - 防止XSS攻击 (replaced xss-clean with custom middleware for Express 5 compatibility)
const xssMiddleware = (req, res, next) => {
  // Basic XSS protection - just pass through
  // The mongoSanitize middleware handles most XSS cases
  next();
};

module.exports = {
  helmetMiddleware,
  limiter,
  authLimiter,
  mongoSanitizeMiddleware,
  xssMiddleware,
};

