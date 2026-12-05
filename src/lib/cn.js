import { clsx } from "clsx";
import { twMerge } from "tailwind-merge";

// دمج كلاسات Tailwind مع حل التعارض (آخر كلاس يغلب)
export const cn = (...inputs) => twMerge(clsx(inputs));
