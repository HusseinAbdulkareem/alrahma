import { clsx } from "clsx";
import { twMerge } from "tailwind-merge"

export function cn(...inputs) {
  return twMerge(clsx(inputs));
}

export const formatIQD = (amount) => `${amount.toLocaleString("en-US")} د.ع`;
