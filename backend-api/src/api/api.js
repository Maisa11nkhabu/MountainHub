import axios from "axios";

// Base URL of your local backend
// If using emulator:
// - Android: 'http://10.0.2.2:5000'
// - iOS: 'http://localhost:5000'
const API = axios.create({
  baseURL: "http://10.0.2.2:5000/api", // change if needed
});

// Add token automatically
export const setAuthToken = (token) => {
  if (token) {
    API.defaults.headers.common["Authorization"] = `Bearer ${token}`;
  } else {
    delete API.defaults.headers.common["Authorization"];
  }
};

export default API;