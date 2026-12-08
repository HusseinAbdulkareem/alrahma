import { clsx } from "clsx";
import i18n from "@/i18n";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatIQD = (amount) =>
  `${amount.toLocaleString("en-US")} ${i18n.t("units.iqd")}`;

// (2026, 11) -> "كانون الأول 2026" / "December 2026" (أرقام لاتينية بالحالتين)
export const formatMonth = (year, monthIndex) =>
  new Date(year, monthIndex, 1).toLocaleDateString(
    i18n.language === "ar" ? "ar-IQ-u-nu-latn" : "en-US",
    { month: "long", year: "numeric" },
  );

// "2026-12-02" -> "02/12/2026"
export const formatDate = (iso) => {
  const [year, month, day] = iso.split("-");
  return `${day}/${month}/${year}`;
};

// "2026-12-02T09:05" -> "02/12/2026 - 9:05 ص"
export const formatDateTime = (iso) => {
  const [date, time] = iso.split("T");
  const [year, month, day] = date.split("-");
  const [hours, minutes] = time.split(":").map(Number);
  const period = i18n.t(hours < 12 ? "units.am" : "units.pm");
  return `${day}/${month}/${year} - ${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

// "13:30" -> "1:30 م"
export const formatTime = (value) => {
  const [hours, minutes] = value.split(":").map(Number);
  const period = i18n.t(hours < 12 ? "units.am" : "units.pm");
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

// العمر بالسنوات من تاريخ الميلاد (YYYY-MM-DD) نسبةً إلى تاريخ معيّن
export const ageFrom = (birthDate, onDate) => {
  const [by, bm, bd] = birthDate.split("-").map(Number);
  const [y, m, d] = onDate.split("-").map(Number);
  return y - by - (m < bm || (m === bm && d < bd) ? 1 : 0);
};

// تاريخ اليوم بتوقيت الجهاز بصيغة YYYY-MM-DD
export const today = () => {
  const now = new Date();
  const pad = (n) => String(n).padStart(2, "0");
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`;
};
