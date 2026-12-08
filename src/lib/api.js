import i18n from "@/i18n";
import { clearSession, getToken } from "@/lib/store";

// عنوان الـ API. دون متغير البيئة: الجهاز نفسه الذي فُتح منه الموقع على المنفذ 8000
const base = () =>
  process.env.NEXT_PUBLIC_API_BASE_URL ||
  `${window.location.protocol}//${window.location.hostname}:8000/api/`;

export class ApiError extends Error {
  constructor(message, status) {
    super(message);
    this.status = status;
  }
}

// يعيد الرد كما هو { success, data, message }، أو Blob للملفات
export async function api(path, { method = "GET", body, params, blob = false } = {}) {
  const url = new URL(path, base());
  for (const [key, value] of Object.entries(params ?? {})) {
    if (value != null) url.searchParams.set(key, value);
  }

  const token = getToken();
  let response;
  try {
    response = await fetch(url, {
      method,
      body: body ? JSON.stringify(body) : undefined,
      headers: {
        Accept: "application/json",
        "Accept-Language": i18n.language === "en" ? "en" : "ar",
        ...(body ? { "Content-Type": "application/json" } : {}),
        ...(token ? { Authorization: `Bearer ${token}` } : {}),
      },
      signal: AbortSignal.timeout(20000),
    });
  } catch {
    throw new ApiError(i18n.t("errors.network"));
  }

  if (response.ok) return blob ? response.blob() : response.json();

  // انتهت الجلسة أو أُلغيت من الخادم
  if (response.status === 401 && token) clearSession();
  const error = await response.json().catch(() => null);
  throw new ApiError(error?.message || i18n.t("errors.unknown"), response.status);
}
