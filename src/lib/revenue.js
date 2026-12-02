// بيانات الإيراد (دمي داتا، تنحذف لما يجهز الباك إند) مشتركة بين رئيسية المدير وتقارير المحاسب
export const REVENUE_PERIODS = [
  { value: "7", label: "آخر 7 أيام", days: 7 },
  { value: "30", label: "آخر 30 يوم", days: 30 },
  { value: "months", label: "شهريًا" },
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
  { label: "تموز", expected: 29800000, collected: 28100000 },
  { label: "آب", expected: 31200000, collected: 29900000 },
  { label: "أيلول", expected: 30500000, collected: 29400000 },
  { label: "تشرين الأول", expected: 32400000, collected: 31000000 },
  { label: "تشرين الثاني", expected: 33100000, collected: 31700000 },
  { label: "كانون الأول", expected: 2400000, collected: 2200000 },
];

const sum = (rows, key) => rows.reduce((total, row) => total + row[key], 0);

// today: إجمالي اليوم الحالي { expected, collected } ينحط مكان آخر يوم بالسلسلة
export function buildRevenueSeries(periodValue, today) {
  if (periodValue === "months") return pastMonths;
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
