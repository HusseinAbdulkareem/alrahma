import i18n from "@/i18n";

// بيانات الإيراد (دمي داتا، تنحذف لما يجهز الباك إند) مشتركة بين رئيسية المدير وتقارير المحاسب
export const REVENUE_PERIODS = [
  { value: "7", days: 7 },
  { value: "30", days: 30 },
  { value: "months" },
];

const TODAY = new Date("2026-12-02T12:00:00");
const FRIDAY = 5; // عطلة المجمع

// آخر 30 يوم (الأقدم أولًا): المتوقع = حجوزات اليوم، المدفوع = اللي انقبض فعلًا
const pastDays = Array.from({ length: 30 }, (_, i) => {
  const offset = 29 - i;
  const date = new Date(TODAY);
  date.setDate(TODAY.getDate() - offset);
  const expected = 1100000 + ((offset * 7) % 9) * 45000;
  return {
    offset,
    day: date.getDay(),
    label: `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
    expected,
    collected: expected - ((offset * 5) % 7) * 20000,
  };
}).filter((d) => d.day !== FRIDAY);

// آخر 6 شهور (الأحدث = الشهر الحالي لحد اليوم)
const pastMonths = [
  { month: 6, expected: 29800000, collected: 28100000 },
  { month: 7, expected: 31200000, collected: 29900000 },
  { month: 8, expected: 30500000, collected: 29400000 },
  { month: 9, expected: 32400000, collected: 31000000 },
  { month: 10, expected: 33100000, collected: 31700000 },
  { month: 11, expected: 2400000, collected: 2200000 },
];

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

// today: إجمالي اليوم الحالي { expected, collected } ينحط مكان آخر يوم بالسلسلة
export function buildRevenueSeries(periodValue, today) {
  if (periodValue === "months") {
    // اسم الشهر حسب اللغة الحالية (عراقي بالعربي: تموز، آب، ...)
    const locale = i18n.language === "ar" ? "ar-IQ-u-nu-latn" : "en-US";
    return pastMonths.map(({ month, ...rest }) => ({
      ...rest,
      label: new Date(2026, month, 1).toLocaleDateString(locale, { month: "long" }),
    }));
  }
  const period = REVENUE_PERIODS.find((p) => p.value === periodValue);
  return pastDays
    .filter((d) => d.offset < period.days)
    .map((d) =>
      d.offset === 0
        ? { label: d.label, expected: today.expected, collected: today.collected }
        : { label: d.label, expected: d.expected, collected: d.collected },
    );
}

export const sumRevenue = (series, key) => sum(series, key);
