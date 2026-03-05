import API from "./api";

// Checkout - Create order from cart
export const checkoutCart = async () => {
  const res = await API.post("/orders/checkout");
  return res.data;
};

// Create order (single product - legacy)
export const createOrder = async (products) => {
  const res = await API.post("/orders", { products });
  return res.data;
};

// Get my orders (logged-in buyer)
export const fetchMyOrders = async () => {
  const res = await API.get("/orders/my-orders");
  return res.data;
};

// Get buyer orders
export const getBuyerOrders = async () => {
  const res = await API.get("/orders/buyer");
  return res.data;
};

// Get seller orders
export const getSellerOrders = async () => {
  const res = await API.get("/orders/seller");
  return res.data;
};

// Get all orders (admin)
export const getAllOrders = async () => {
  const res = await API.get("/orders");
  return res.data;
};

// Update order status
export const updateOrderStatus = async (id, status) => {
  const res = await API.put(`/orders/${id}/status`, { status });
  return res.data;
};

// Simulate payment for an order
export const payForOrder = async (id) => {
  const res = await API.put(`/orders/${id}/pay`);
  return res.data;
};
