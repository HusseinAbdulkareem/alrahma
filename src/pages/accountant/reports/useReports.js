import { useState } from "react";
import {
  REVENUE_PERIODS,
  buildRevenueSeries,
  sumRevenue,
} from "@/lib/revenue";

// الدمي داتا (تنحذف لما يجهز الباك إند): إجمالي اليوم الحالي
const today = { expected: 990000, collected: 915000 };

export function useReports() {
  const [period, setPeriod] = useState(REVENUE_PERIODS[0].value);

  const series = buildRevenueSeries(period, today);
  const expected = sumRevenue(series, "expected");
  const collected = sumRevenue(series, "collected");

  return {
    period,
    setPeriod,
    periods: REVENUE_PERIODS,
    series,
    expected,
    collected,
    uncollected: expected - collected,
    // الأحدث أولًا بالجدول
    rows: [...series].reverse(),
    isMonthly: period === "months",
  };
}
