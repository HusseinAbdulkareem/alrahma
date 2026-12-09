import axios from "axios";
import i18n from "@/i18n";

export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || `${window.location.protocol}//${window.location.hostname}:8000/api/`,
  headers: { Accept: "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers["Accept-Language"] = i18n.language?.startsWith("en") ? "en" : "ar";
  return config;
});

api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && localStorage.getItem("token")) {
    window.dispatchEvent(new Event("auth:expired"));
  }
  return Promise.reject(error);
});

export const errorMessage = (error) =>
  error?.response?.data?.message ||
  i18n.t(error?.response ? "errors.unknown" : "errors.network");

export const useAxios = () => api;
