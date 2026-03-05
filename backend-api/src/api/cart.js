import API from "./api";

// Get user's cart
export const fetchCart = async () => {
  const res = await API.get("/cart");
  return res.data;
};

// Add item to cart
export const addToCart = async (productId, quantity = 1) => {
  const res = await API.post("/cart/add", { productId, quantity });
  return res.data;
};

// Remove item from cart
export const removeFromCart = async (productId) => {
  const res = await API.post("/cart/remove", { productId });
  return res.data;
};

// Update item quantity in cart
export const updateCartQuantity = async (productId, quantity) => {
  const res = await API.put("/cart/update", { productId, quantity });
  return res.data;
};

// Clear cart
export const clearCart = async () => {
  const res = await API.delete("/cart/clear");
  return res.data;
};

// Checkout - Create orders from cart
export const checkoutCart = async () => {
  const res = await API.post("/cart/checkout");
  return res.data;
};

