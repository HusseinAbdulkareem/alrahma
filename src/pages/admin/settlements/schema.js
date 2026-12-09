import { formatDate, formatMonth } from "@/lib/utils";

// الفترات تأتي من الـ API حسب المدة التي حددها المدير: شهرية أو نصف شهرية أو أسبوعية
export function periodLabel({ key, from, to }) {
  if (key.length === 7) {
    const [year, month] = key.split("-").map(Number);
    return formatMonth(year, month - 1);
  }
  return `${formatDate(from)} - ${formatDate(to)}`;
}
