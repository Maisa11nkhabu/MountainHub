const Joi = require("joi");

// Validation schemas
const schemas = {
  // User registration validation
  register: Joi.object({
    name: Joi.string().min(2).max(50).required(),
    email: Joi.string().email().required(),
    password: Joi.string().min(6).required(),
    role: Joi.string().valid("buyer", "seller").default("buyer"),
  }),

  // User login validation
  login: Joi.object({
    email: Joi.string().email().required(),
    password: Joi.string().required(),
  }),

  // Product validation
  product: Joi.object({
    name: Joi.string().min(2).max(100).required(),
    price: Joi.number().positive().required(),
    description: Joi.string().max(1000).allow(""),
    category: Joi.string().max(50).allow(""),
    stock: Joi.number().integer().min(0).default(0),
  }),

  // Product update validation
  productUpdate: Joi.object({
    name: Joi.string().min(2).max(100),
    price: Joi.number().positive(),
    description: Joi.string().max(1000).allow(""),
    category: Joi.string().max(50).allow(""),
    stock: Joi.number().integer().min(0),
  }).min(1),

  // Cart add item validation
  cartAddItem: Joi.object({
    productId: Joi.string().required(),
    quantity: Joi.number().integer().min(1).default(1),
  }),

  // Order status update validation
  orderStatusUpdate: Joi.object({
    status: Joi.string()
      .valid("Pending", "Paid", "Processing", "Confirmed", "Shipped", "Delivered", "Cancelled")
      .required(),
  }),

  // Notification validation
  notification: Joi.object({
    title: Joi.string().min(1).max(100).required(),
    message: Joi.string().min(1).max(500).required(),
  }),
};

// Middleware factory for validation
const validate = (schema) => {
  return (req, res, next) => {
    const { error } = schema.validate(req.body, {
      abortEarly: false,
      stripUnknown: true,
    });

    if (error) {
      const errors = error.details.map((detail) => ({
        field: detail.path.join("."),
        message: detail.message,
      }));

      return res.status(400).json({
        success: false,
        message: "Validation failed",
        errors,
      });
    }

    next();
  };
};

module.exports = {
  schemas,
  validate,
};
