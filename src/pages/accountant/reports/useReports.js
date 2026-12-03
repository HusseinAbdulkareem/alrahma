import { useState } from "react";
import { todayTotals } from "@/data";
import {
  REVENUE_PERIODS,
  buildRevenueSeries,
  sumRevenue,
} from "@/lib/revenue";

export function useReports() {
  const [period, setPeriod] = useState(REVENUE_PERIODS[0].value);

  const series = buildRevenueSeries(period, todayTotals());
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
