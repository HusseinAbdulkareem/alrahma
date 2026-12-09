import i18n from "@/i18n";

export const REVENUE_PERIODS = [
  { value: "7" },
  { value: "30" },
  { value: "months" },
];

const label = (date) =>
  `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`;
const noon = (iso) => new Date(`${iso}T12:00:00`);

const monthName = (month) =>
  noon(`${month}-01`).toLocaleDateString(i18n.language === "ar" ? "ar-IQ-u-nu-latn" : "en-US", {
    month: "long",
  });

export const labelSeries = (series) =>
  series.map((point) => ({
    ...point,
    label: point.date.length === 7 ? monthName(point.date) : label(noon(point.date)),
  }));
