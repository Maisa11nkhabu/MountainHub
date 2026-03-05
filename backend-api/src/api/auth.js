import API, { setAuthToken } from "./api";

// Register user
export const registerUser = async (data) => {
  const res = await API.post("/users/register", data);
  return res.data;
};

// Login user
export const loginUser = async (data) => {
  const res = await API.post("/users/login", data);
  if (res.data.token) {
    setAuthToken(res.data.token);
  }
  return res.data;
};