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

const REVENUE_PERIODS = [
  { value: "7", label: "آخر 7 أيام", days: 7 },
  { value: "30", label: "آخر 30 يوم", days: 30 },
];

const TODAY = new Date("2026-12-02T12:00:00");
const FRIDAY = 5; // عطلة المجمع

// إيراد آخر 30 يوم (الأقدم أولًا)، اليوم الأخير = المدفوع فعلًا اليوم
const pastRevenue = Array.from({ length: 30 }, (_, i) => {
  const offset = 29 - i;
  const date = new Date(TODAY);
  date.setDate(TODAY.getDate() - offset);
  return {
    offset,
    day: date.getDay(),
    label: `${String(date.getDate()).padStart(2, "0")}/${String(date.getMonth() + 1).padStart(2, "0")}`,
    revenue: 1000000 + ((offset * 7) % 9) * 45000,
  };
}).filter((d) => d.day !== FRIDAY);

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

  const days = REVENUE_PERIODS.find((p) => p.value === revenuePeriod).days;
  const revenueDaily = pastRevenue
    .filter((d) => d.offset < days)
    .map((d) => ({
      label: d.label,
      revenue: d.offset === 0 ? stats.collected : d.revenue,
    }));
  const revenueTotal = sum(revenueDaily, "revenue");

  return {
    stats,
    revenuePeriod,
    setRevenuePeriod,
    revenuePeriods: REVENUE_PERIODS,
    revenueDaily,
    revenueTotal,
    rows,
    noShowPatients,
  };
}
