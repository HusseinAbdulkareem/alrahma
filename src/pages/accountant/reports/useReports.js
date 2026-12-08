import { useState } from "react";
import { useInvoicePayment } from "@/hooks/useInvoicePayment";
import { useApi } from "@/lib/query";
import { REVENUE_PERIODS, labelSeries } from "@/lib/revenue";
import { today } from "@/lib/utils";

export function useReports() {
  const [period, setPeriod] = useState(REVENUE_PERIODS[0].value);
  const [date, setDate] = useState(today);
  const payment = useInvoicePayment();

  const revenue = useApi("accountant/revenue", { period }, { list: true });
  const cashbox = useApi("accountant/cashbox", { date }, { list: true });
  const debts = useApi("accountant/debts");

  const series = labelSeries(revenue.data?.series ?? []);

  return {
    period,
    setPeriod,
    periods: REVENUE_PERIODS,
    revenue,
    series,
    // الأحدث أولًا بالجدول
    rows: [...series].reverse(),
    isMonthly: series[0]?.date.length === 7,

    date,
    setDate,
    cashbox,
    debts,
    payment,
  };
}
