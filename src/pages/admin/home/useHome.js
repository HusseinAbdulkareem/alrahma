import { useState } from "react";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const todayRows = [
  { id: 1, doctor: "د. أحمد الكربلائي", patients: 14, booked: 18, waiting: 3, expected: 350000, collected: 325000 },
  { id: 2, doctor: "د. سارة الحسيني", patients: 17, booked: 23, waiting: 3, expected: 340000, collected: 320000 },
  { id: 3, doctor: "د. علي الموسوي", patients: 9, booked: 12, waiting: 4, expected: 300000, collected: 270000 },
];

const noShowPatients = [
  { id: 1, name: "حسين علي", phone: "07701112233", missed: 4 },
  { id: 2, name: "زينب كاظم", phone: "07802223344", missed: 3 },
  { id: 3, name: "محمد جاسم", phone: "07903334455", missed: 3 },
  { id: 4, name: "فاطمة حسن", phone: "07714445566", missed: 2 },
];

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

export function useHome() {
  const rows = todayRows;
  const [revenuePeriod, setRevenuePeriod] = useState(REVENUE_PERIODS[0].value);

  const stats = {
    patients: sum(rows, "patients"),
    booked: sum(rows, "booked"),
    waiting: sum(rows, "waiting"),
    expected: sum(rows, "expected"),
    collected: sum(rows, "collected"),
  };

  const period = REVENUE_PERIODS.find((p) => p.value === revenuePeriod);
  const revenueSeries =
    revenuePeriod === "months"
      ? pastMonths
      : pastDays
          .filter((d) => d.offset < period.days)
          .map((d) =>
            d.offset === 0
              ? { label: d.label, expected: stats.expected, collected: stats.collected }
              : { label: d.label, expected: d.expected, collected: d.collected },
          );

  return {
    stats,
    revenuePeriod,
    setRevenuePeriod,
    revenuePeriods: REVENUE_PERIODS,
    revenueSeries,
    revenueExpected: sum(revenueSeries, "expected"),
    revenueCollected: sum(revenueSeries, "collected"),
    rows,
    noShowPatients,
  };
}
