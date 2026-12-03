import i18n from "@/i18n";
import { TODAY, revenueDaily, revenueMonthly } from "@/data";

// الإيراد: التاريخ من db.json واليوم الحالي من فواتير اليوم، مشترك بين رئيسية المدير وتقارير المحاسب
export const REVENUE_PERIODS = [
  { value: "7", days: 7 },
  { value: "30", days: 30 },
  { value: "months" },
];

const FRIDAY = 5; // عطلة المجمع
const DAY_MS = 864e5;

const label = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
const noon = (iso) => new Date(`${iso}T12:00:00`);

// الأيام السابقة من db.json (الأقدم أولًا) مع بعدها عن اليوم بالأيام
const pastDays = revenueDaily
  .map((d) => ({
    ...d,
    offset: Math.round((noon(TODAY) - noon(d.date)) / DAY_MS),
    label: label(noon(d.date)),
  }))
  .filter((d) => noon(d.date).getDay() !== FRIDAY);

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

// today: إجمالي اليوم الحالي { expected, collected } من فواتير اليوم
export function buildRevenueSeries(periodValue, today) {
  const todayPoint = {
    label: label(noon(TODAY)),
    expected: today.expected,
    collected: today.collected,
  };

  if (periodValue === "months") {
    // اسم الشهر حسب اللغة الحالية (عراقي بالعربي: تموز، آب، ...)
    const locale = i18n.language === "ar" ? "ar-IQ-u-nu-latn" : "en-US";
    const monthLabel = (month) =>
      new Date(`${month}-01T12:00:00`).toLocaleDateString(locale, { month: "long" });

    // الشهر الحالي = أيامه السابقة + اليوم
    const currentMonth = TODAY.slice(0, 7);
    const monthDays = revenueDaily.filter((d) => d.date.startsWith(currentMonth));
    const current = {
      month: currentMonth,
      expected: sum(monthDays, "expected") + today.expected,
      collected: sum(monthDays, "collected") + today.collected,
    };
    return [...revenueMonthly, current].map(({ month, ...rest }) => ({
      ...rest,
      label: monthLabel(month),
    }));
  }

  const period = REVENUE_PERIODS.find((p) => p.value === periodValue);
  return [
    ...pastDays
      .filter((d) => d.offset >= 1 && d.offset < period.days)
      .map((d) => ({ label: d.label, expected: d.expected, collected: d.collected })),
    todayPoint,
  ];
}

export const sumRevenue = (series, key) => sum(series, key);
