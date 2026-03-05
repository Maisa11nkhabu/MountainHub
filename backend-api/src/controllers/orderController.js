const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");
const stripe = require("../config/stripe");
const { sendPushNotification } = require("../utils/pushNotifications");

// ------------------- CHECKOUT - Create Stripe PaymentIntent -------------------
exports.checkout = async (req, res) => {
  try {
    const cart = await Cart.findOne({ user: req.user._id }).populate("items.product");

    if (!cart || cart.items.length === 0) {
      return res.status(400).json({ message: "Cart is empty" });
    }

    let totalPrice = 0;
    const orderItems = [];

    for (const item of cart.items) {
      const product = item.product;
      if (!product) return res.status(400).json({ message: `Product not found` });
      if (product.stock < item.quantity)
        return res.status(400).json({ message: `Not enough stock for ${product.name}` });

      totalPrice += product.price * item.quantity;

      orderItems.push({
        product: product._id,
        name: product.name,
        price: product.price,
        quantity: item.quantity,
        seller: product.seller,
      });
    }

    // Create Order with Pending status
    const order = await Order.create({
      user: req.user._id,
      items: orderItems,
      totalPrice,
      status: "Pending",
    });

    // Create Stripe PaymentIntent
    const paymentIntent = await stripe.paymentIntents.create({
      amount: Math.round(totalPrice * 100),
      currency: "usd",
      metadata: { orderId: order._id.toString() },
    });

    // Clear cart
    cart.items = [];
    await cart.save();

    res.status(200).json({
      clientSecret: paymentIntent.client_secret,
      orderId: order._id,
      totalPrice,
    });
  } catch (error) {
    console.error("Checkout error:", error);
    res.status(500).json({ message: error.message });
  }
};

// ------------------- GET ORDERS FOR LOGGED-IN BUYER -------------------
exports.getMyOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- GET ALL ORDERS FOR BUYER (ADMIN) -------------------
exports.getBuyerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ user: req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- GET SELLER ORDERS -------------------
exports.getSellerOrders = async (req, res) => {
  try {
    const orders = await Order.find({ "items.seller": req.user._id }).sort({ createdAt: -1 });
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- GET ALL ORDERS (ADMIN) -------------------
exports.getAllOrders = async (req, res) => {
  try {
    const orders = await Order.find().sort({ createdAt: -1 }).populate("user", "name email");
    res.json(orders);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- UPDATE ORDER STATUS (SELLER/ADMIN) -------------------
exports.updateOrderStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    const allowedStatuses = ["Pending", "Paid", "Processing", "Confirmed", "Shipped", "Delivered", "Cancelled"];
    if (!allowedStatuses.includes(status))
      return res.status(400).json({ message: "Invalid status update" });

    const order = await Order.findById(id).populate("user", "name pushToken");
    if (!order) return res.status(404).json({ message: "Order not found" });

    if (order.status === "Delivered" || order.status === "Cancelled")
      return res.status(400).json({ message: "Order already finalized" });

    order.status = status;
    await order.save();

    // Notify buyer
    if (order.user.pushToken)
      await sendPushNotification(order.user.pushToken, `Your order #${order._id} is now ${status}`);

    res.json({ message: "Order updated successfully", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- PAYMENT SIMULATION -------------------
exports.payForOrder = async (req, res) => {
  try {
    const { id } = req.params;
    const order = await Order.findById(id).populate("user", "name pushToken");
    if (!order) return res.status(404).json({ message: "Order not found" });
    if (order.status !== "Pending") return res.status(400).json({ message: "Order already processed" });

    order.status = "Paid";
    order.isPaid = true;
    order.paidAt = new Date();
    await order.save();

    // Notify buyer
    if (order.user.pushToken)
      await sendPushNotification(order.user.pushToken, `Payment successful for order #${order._id}`);

    res.json({ message: "Payment successful", order });
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};

// ------------------- CREATE SINGLE PRODUCT ORDER (BACKWARD COMPATIBILITY) -------------------
exports.createOrder = async (req, res) => {
  try {
    const { productId, quantity } = req.body;
    const product = await Product.findById(productId).populate("seller", "name pushToken");
    if (!product) return res.status(404).json({ message: "Product not found" });

    if (product.stock !== undefined && product.stock < quantity)
      return res.status(400).json({ message: "Not enough stock available" });

    if (product.stock !== undefined) {
      product.stock -= quantity;
      await product.save();
    }

    const order = await Order.create({
      user: req.user._id,
      items: [
        {
          product: product._id,
          name: product.name,
          price: product.price,
          quantity,
          seller: product.seller._id,
        },
      ],
      totalPrice: product.price * quantity,
      status: "Pending",
    });

    // Notify seller
    if (product.seller.pushToken)
      await sendPushNotification(product.seller.pushToken, `New order: ${req.user.name} bought ${product.name}`);

    // Notify buyer
    if (req.user.pushToken)
      await sendPushNotification(req.user.pushToken, `Your order for ${product.name} was placed successfully!`);

    res.status(201).json(order);
  } catch (err) {
    res.status(500).json({ message: err.message });
  }
};