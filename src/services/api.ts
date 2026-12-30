import axios from "axios";

export const API_BASE_URL =
  (import.meta.env.VITE_API_BASE_URL as string | undefined) ?? "http://localhost:5000/api";

const api = axios.create({
  baseURL: API_BASE_URL,
});

api.interceptors.request.use((config) => {
  const token =
    localStorage.getItem("contenthub_token") ?? sessionStorage.getItem("contenthub_token");
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
});

api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status as number | undefined;
    const url = String(error.config?.url ?? "");
    const hasToken = Boolean(
      localStorage.getItem("contenthub_token") ?? sessionStorage.getItem("contenthub_token"),
    );
    const isAuthEndpoint = url.includes("/login") || url.includes("/signup");

    if (status === 401 && hasToken && !isAuthEndpoint) {
      localStorage.removeItem("contenthub_token");
      localStorage.removeItem("contenthub_remember");
      sessionStorage.removeItem("contenthub_token");
      window.location.assign("/login");
    }

    return Promise.reject(error);
  },
);

export default api;
