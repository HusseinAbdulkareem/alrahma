import axios from "axios";
import i18n from "@/i18n";

// اتصال واحد بالـ API لكل الشاشات
export const api = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:8000/api/",
  headers: { Accept: "application/json" },
  timeout: 20000,
});

api.interceptors.request.use((config) => {
  const token = localStorage.getItem("token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  config.headers["Accept-Language"] = i18n.language?.startsWith("en") ? "en" : "ar";
  return config;
});

// انتهت الجلسة أو أُلغيت من الخادم: العودة إلى صفحة الدخول
api.interceptors.response.use(undefined, (error) => {
  if (error.response?.status === 401 && localStorage.getItem("token")) {
    window.dispatchEvent(new Event("auth:expired"));
  }
  return Promise.reject(error);
});

// رسالة الخادم جاهزة ومترجمة، وإن لم يوجد رد فالمشكلة في الاتصال
export const errorMessage = (error) =>
  error?.response?.data?.message ||
  i18n.t(error?.response ? "errors.unknown" : "errors.network");

export const useAxios = () => api;
