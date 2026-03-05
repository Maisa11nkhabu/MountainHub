const stripe = require("../config/stripe");
const Order = require("../models/Order");
const Cart = require("../models/Cart");
const Product = require("../models/Product");

exports.stripeWebhook = async (req, res) => {
  const sig = req.headers["stripe-signature"];

  let event;

  try {
    event = stripe.webhooks.constructEvent(
      req.body,
      sig,
      process.env.STRIPE_WEBHOOK_SECRET
    );
  } catch (err) {
    console.error(`Webhook Error: ${err.message}`);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }

  if (event.type === "payment_intent.succeeded") {
    const paymentIntent = event.data.object;
    const orderId = paymentIntent.metadata.orderId;

    try {
      const order = await Order.findById(orderId).populate("items.product");

      if (!order) {
        console.error("Order not found:", orderId);
        return res.status(404).send("Order not found");
      }

      // Mark as Paid
      order.isPaid = true;
      order.status = "Paid";
      order.paidAt = new Date();
      await order.save();

      // Reduce Stock
      for (const item of order.items) {
        const product = await Product.findById(item.product._id);
        if (product) {
          product.stock -= item.quantity;
          await product.save();
        }
      }

      // Clear Cart
      await Cart.findOneAndUpdate({ user: order.user }, { items: [] });

      console.log("Payment succeeded for order:", orderId);
    } catch (err) {
      console.error("Error processing webhook:", err);
    }
  }

  res.json({ received: true });
};

