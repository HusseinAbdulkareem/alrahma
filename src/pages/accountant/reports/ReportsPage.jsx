import { Banknote, Hourglass, Receipt } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import RevenueChart from "@/components/shared/RevenueChart";
import RevenueTable from "@/features/accountant/reports/RevenueTable";
import { formatIQD } from "@/lib/utils";
import { useReports } from "./useReports";

export default function ReportsPage() {
  const {
    period,
    setPeriod,
    periods,
    series,
    expected,
    collected,
    uncollected,
    rows,
    isMonthly,
  } = useReports();

  return (
    <div className="space-y-4">
      <PageHeader
        title="التقارير"
        subtitle="الإيرادات اليومية والشهرية مقابل المدفوع فعلًا"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Receipt} label="الإيراد المتوقع" value={formatIQD(expected)} />
        <StatCard icon={Banknote} label="المدفوع فعلًا" value={formatIQD(collected)} />
        <StatCard icon={Hourglass} label="غير المحصّل" value={formatIQD(uncollected)} />
      </div>

      <RevenueChart
        series={series}
        expected={expected}
        collected={collected}
        period={period}
        periods={periods}
        onPeriodChange={setPeriod}
      />

      <RevenueTable rows={rows} isMonthly={isMonthly} />
    </div>
  );
}
