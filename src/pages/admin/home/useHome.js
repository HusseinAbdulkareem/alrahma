import { useState } from "react";
import { useApi } from "@/lib/query";
import { REVENUE_PERIODS, labelSeries } from "@/lib/revenue";

// تُعرض عناصر الصفحة بعد وصول البيانات، لكن React يقرأ القيم قبل ذلك
const NO_STATS = { patients: 0, booked: 0, waiting: 0, expected: 0, collected: 0 };

export function useHome() {
  const [revenuePeriod, setRevenuePeriod] = useState(REVENUE_PERIODS[0].value);
  const query = useApi("admin/home");
  const revenue = useApi("accountant/revenue", { period: revenuePeriod }, { list: true });

  return {
    query,
    stats: query.data?.stats ?? NO_STATS,
    rows: query.data?.rows ?? [],
    noShowPatients: query.data?.noShowPatients ?? [],

    revenue,
    revenuePeriod,
    setRevenuePeriod,
    revenuePeriods: REVENUE_PERIODS,
    revenueSeries: labelSeries(revenue.data?.series ?? []),
    revenueExpected: revenue.data?.expected ?? 0,
    revenueCollected: revenue.data?.collected ?? 0,
  };
}
