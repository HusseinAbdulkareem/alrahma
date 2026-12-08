import i18n from "@/i18n";

// فترات رسم الإيراد، والأرقام من الخادم (GET accountant/revenue)
export const REVENUE_PERIODS = [
  { value: "7" },
  { value: "30" },
  { value: "months" },
];

const label = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
const noon = (iso) => new Date(`${iso}T12:00:00`);

// اسم الشهر حسب اللغة الحالية (الأسماء العراقية بالعربية: تموز، آب، ...)
const monthName = (month) =>
  noon(`${month}-01`).toLocaleDateString(i18n.language === "ar" ? "ar-IQ-u-nu-latn" : "en-US", {
    month: "long",
  });

// نقاط الخادم { date, expected, collected } مع التسمية المعروضة. التاريخ YYYY-MM يعني شهرًا
export const labelSeries = (series) =>
  series.map((point) => ({
    ...point,
    label: point.date.length === 7 ? monthName(point.date) : label(noon(point.date)),
  }));
