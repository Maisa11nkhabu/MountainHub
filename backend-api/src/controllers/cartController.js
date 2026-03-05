const Cart = require("../models/Cart");
const Product = require("../models/Product");
const Order = require("../models/Order");
const { sendPushNotification } = require("../utils/pushNotifications");

// Get cart
exports.getCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    res.json(cart || { user: req.user._id, items: [] });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Add to cart
exports.addToCart = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const product = await Product.findById(productId);
    if (!product) return res.status(404).json({ message: "Product not found" });

    let cart = await Cart.findOne({ user: req.user._id });

    if (!cart) {
      cart = await Cart.create({ user: req.user._id, items: [] });
    }

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);

    if (itemIndex > -1) {
      cart.items[itemIndex].quantity += quantity;
    } else {
      cart.items.push({ product: productId, quantity });
    }

    await cart.save();
    await cart.populate("items.product");
    res.json(cart);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Remove item from cart
exports.removeFromCart = async (req, res) => {
  try {
    const { productId } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = cart.items.filter(item => item.product.toString() !== productId);

    await cart.save();
    await cart.populate("items.product");
    res.json(cart);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Update item quantity
exports.updateCartItemQuantity = async (req, res) => {
  try {
    const { productId, quantity } = req.body;

    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    const itemIndex = cart.items.findIndex(item => item.product.toString() === productId);
    
    if (itemIndex === -1) {
      return res.status(404).json({ message: "Item not found in cart" });
    }

    if (quantity <= 0) {
      // Remove item if quantity is 0 or less
      cart.items.splice(itemIndex, 1);
    } else {
      cart.items[itemIndex].quantity = quantity;
    }

    await cart.save();
    await cart.populate("items.product");
    res.json(cart);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Clear cart
exports.clearCart = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id });
    if (!cart) return res.status(404).json({ message: "Cart not found" });

    cart.items = [];
    await cart.save();
    res.json(cart);

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

// Checkout - Create orders from cart
exports.checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");
    
    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    const orders = [];
    const failedItems = [];

    for (const item of cart.items) {
      const product = item.product;

      // Check stock availability
      if (!product || product.stock < item.quantity) {
        failedItems.push({
          product: product?._id || item.product,
          name: product?.name || "Unknown",
          requested: item.quantity,
          available: product?.stock || 0
        });
        continue;
      }

      // Reduce stock
      product.stock -= item.quantity;
      await product.save();

      // Create order
      const order = await Order.create({
        product: product._id,
        buyer: req.user._id,
        seller: product.seller,
        quantity: item.quantity,
        status: "Pending"
      });

      // Send notification to seller
      await sendPushNotification(
        product.seller?.pushToken,
        `New order for ${product.name}`
      );

      orders.push(order);
    }

    // Clear cart after checkout
    cart.items = [];
    await cart.save();

    res.json({
      message: "Checkout completed",
      ordersCreated: orders.length,
      orders,
      failedItems: failedItems.length > 0 ? failedItems : undefined
    });

  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

