import axios from "axios";

export const TOKEN_KEY = "hiretrack_token";

// One configured axios instance used by every page
const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || "http://localhost:5000/api",
});

// Before every request, attach the saved login token (if any)
api.interceptors.request.use((config) => {
  const token = localStorage.getItem(TOKEN_KEY);
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// Turn an axios error into a readable message
export const errorMessage = (err) =>
  err.response?.data?.message ||
  "Could not reach the server. Check that the backend is running.";

export default api;
