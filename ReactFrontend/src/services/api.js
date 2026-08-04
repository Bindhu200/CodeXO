import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8080/api",
  timeout: 15000, 
  withCredentials: true, 
  headers: {
    "Content-Type": "application/json",
  },
});

API.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.code === 'ECONNABORTED') {
      console.error("Request timed out. The server took too long to respond.");
    }

    if (error.response && error.response.status === 401) {
      localStorage.removeItem("user"); 
      if (window.location.pathname !== "/login") {
        window.location.href = "/login";
      }
    }
    return Promise.reject(error);
  }
);

// Auth Endpoints
export const loginUser = (credentials) => API.post("/auth/login", credentials);
export const registerUser = (userData) => API.post("/auth/register", userData);
export const googleLoginUser = (idToken) => API.post("/auth/google", { idToken });
export const forgotPassword = (email) => API.post("/auth/forgot-password", { email });
export const resetPassword = (payload) => API.post("/auth/reset-password", payload);
export const logoutUser = () => API.post("/auth/logout"); // FIX: Call this on logout to clear the cookie

// Public Endpoints
export const fetchLandingStats = async () => {
  const response = await API.get("/public/stats");
  return response.data;
};
export const fetchPublicProblems = async () => {
  const response = await API.get("/public/problems");
  return response.data;
};
export const fetchPublicLeaderboard = async () => {
  const response = await API.get("/public/leaderboard");
  return response.data;
};

// Certificate Endpoints
export const fetchMyCertificates = () => API.get("/certificates/my");
export const claimCertificate = (milestone) => API.post(`/certificates/claim/${milestone}`);
export const fetchAllCertificatesAdmin = () => API.get("/certificates/admin/all");
export const verifyCertificate = (hash) => API.get(`/certificates/public/verify/${hash}`);

// Gemini Chat AI Endpoint
export const askChatBot = (question) => API.post("/chat/ask", { question });

export default API;
