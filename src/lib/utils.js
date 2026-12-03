import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatIQD = (amount) => `${amount.toLocaleString("en-US")} د.ع`;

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
  const period = hours < 12 ? "ص" : "م";
  return `${day}/${month}/${year} - ${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};

// "13:30" -> "1:30 م"
export const formatTime = (value) => {
  const [hours, minutes] = value.split(":").map(Number);
  const period = hours < 12 ? "ص" : "م";
  return `${hours % 12 || 12}:${String(minutes).padStart(2, "0")} ${period}`;
};
