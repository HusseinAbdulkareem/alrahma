import Constants from "expo-constants";
import i18n from "@/i18n";
import { clearSession, getToken } from "@/lib/session";

const devHost = () => Constants.expoConfig?.hostUri?.split(":")[0] || "localhost";

export const API_HOST = process.env.EXPO_PUBLIC_API_HOST || devHost();
export const API_BASE = process.env.EXPO_PUBLIC_API_URL || `http://${API_HOST}:8000/api/`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

const buildUrl = (path, params) => {
  const query = Object.entries(params ?? {})
    .filter(([, value]) => value != null)
    .map(([key, value]) => `${encodeURIComponent(key)}=${encodeURIComponent(value)}`)
    .join("&");
  return `${API_BASE}${path}${query ? `?${query}` : ""}`;
};

export const authHeaders = () => {
  const token = getToken();
  return {
    Accept: "application/json",
    "Accept-Language": i18n.language === "en" ? "en" : "ar",
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
  };
};

export async function api(path, { method = "GET", body, params } = {}) {
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), 20000);
  const token = getToken();

  let response;
  try {
    response = await fetch(buildUrl(path, params), {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers: { ...authHeaders(), ...(body ? { "Content-Type": "application/json" } : {}) },
      signal: controller.signal,
    });
  } catch {
    throw new ApiError(i18n.t("errors.network"));
  } finally {
    clearTimeout(timer);
  }

  if (response.ok) return response.json();

  if (response.status === 401 && token) clearSession();
  const error = await response.json().catch(() => null);
  throw new ApiError(error?.message || i18n.t("errors.unknown"), response.status);
}

export const reachable = (url) => url.replace(/\/\/(localhost|127\.0\.0\.1)/, `//${API_HOST}`);
