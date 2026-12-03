import { formatMonth } from "@/lib/utils";

// لا يوجد فورم بهذي الصفحة، فقط ثوابت الأشهر المعروضة
export const months = [
  { value: "2026-12", get label() { return formatMonth(2026, 11); } },
  { value: "2026-11", get label() { return formatMonth(2026, 10); } },
  { value: "2026-10", get label() { return formatMonth(2026, 9); } },
];
