import axios from "axios";

const BASE_URL = "http://localhost:8080";

// Public instance (no Authorization header)
export const apiPublic = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Authenticated instance
export const api = axios.create({
  baseURL: BASE_URL,
  headers: { "Content-Type": "application/json" },
});

// Attach token only when it's a valid string
api.interceptors.request.use((config) => {
  try {
    const token = localStorage.getItem("token");
    // debug (remove later)
    // console.log("axios.request token:", token);

    if (token && token !== "null" && token !== "undefined" && token.length > 10) {
      config.headers.Authorization = `Bearer ${token}`;
    } else {
      delete config.headers.Authorization;
    }
  } catch (e) {
    // if localStorage access fails, make sure no bad header is sent
    delete config.headers.Authorization;
  }
  return config;
}, (err) => Promise.reject(err));

// Optional: log responses (remove in prod)
api.interceptors.response.use(
  (res) => res,
  (error) => {
    // small helpful log
    console.error("API error:", error?.response?.status, error?.response?.data);
    return Promise.reject(error);
  }
);
