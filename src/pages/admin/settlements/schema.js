import { formatMonth, today } from "@/lib/utils";

// لا يوجد نموذج في هذه الصفحة، فقط الأشهر المعروضة: الشهر الحالي وأحد عشر قبله
export const months = Array.from({ length: 12 }, (_, back) => {
  const [year, month] = today().split("-").map(Number);
  const date = new Date(year, month - 1 - back, 1);
  return {
    value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    get label() {
      return formatMonth(date.getFullYear(), date.getMonth());
    },
  };
});
