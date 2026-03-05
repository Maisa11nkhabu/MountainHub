import API from "./api";

// Get all products with optional search and filters
export const fetchProducts = async (keyword = "", minPrice = "", maxPrice = "") => {
  let query = "";
  if (keyword || minPrice || maxPrice) {
    const params = new URLSearchParams();
    if (keyword) params.append("keyword", keyword);
    if (minPrice) params.append("minPrice", minPrice);
    if (maxPrice) params.append("maxPrice", maxPrice);
    query = `?${params.toString()}`;
  }
  const res = await API.get(`/products${query}`);
  return res.data;
};

// Create a product (seller only)
export const createProduct = async (data) => {
  const res = await API.post("/products", data);
  return res.data;
};

// Update product (seller only)
export const updateProduct = async (id, data) => {
  const res = await API.put(`/products/${id}`, data);
  return res.data;
};

// Delete product (seller/admin)
export const deleteProduct = async (id) => {
  const res = await API.delete(`/products/${id}`);
  return res.data;
};