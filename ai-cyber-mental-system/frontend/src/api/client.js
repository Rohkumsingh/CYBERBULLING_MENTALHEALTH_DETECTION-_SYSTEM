import axios from "axios";

const api = axios.create({
  baseURL: import.meta.env.VITE_BACKEND_URL ?? "http://localhost:8080"
});

export const analyzeText = async (text) => {
  const { data } = await api.post("/api/analyze", { text });
  return data;
};

export const fetchDashboard = async () => {
  const { data } = await api.get("/api/dashboard");
  return data;
};

export const fetchAdminFlagged = async () => {
  const { data } = await api.get("/api/admin/flagged");
  return data;
};
