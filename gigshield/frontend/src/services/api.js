import axios from "axios";

const API = axios.create({ baseURL: "/api" });

// Attach JWT token to every request
API.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

// ── Auth ─────────────────────────────────────────────────────────
export const registerWorker = (data) => API.post("/auth/register", data);
export const loginWorker = (data) => API.post("/auth/login", data);
export const logoutWorker = () => API.post("/auth/logout");
export const getMe = () => API.get("/auth/me");

// ── Premium ──────────────────────────────────────────────────────
export const getPremium = (workerId) => API.get(`/premium/${workerId}`);
export const getRisk = (workerId) => API.get(`/premium/risk/${workerId}`);

// ── Disruptions ──────────────────────────────────────────────────
export const simulateDisruption = (data) => API.post("/disruptions/simulate", data);
export const getActiveDisruptions = () => API.get("/disruptions/active");
export const getDisruptionHistory = () => API.get("/disruptions/history");
export const getMockFeed = () => API.get("/disruptions/mock-feed");

// ── Claims ───────────────────────────────────────────────────────
export const getClaims = (workerId) => API.get(`/claims/${workerId}`);
export const getAllClaims = () => API.get("/claims/");

// ── Dashboard ────────────────────────────────────────────────────
export const getAdminDashboard = () => API.get("/dashboard/admin");
export const getWorkerDashboard = (workerId) => API.get(`/dashboard/worker/${workerId}`);
