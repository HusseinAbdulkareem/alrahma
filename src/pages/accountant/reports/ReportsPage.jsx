import { useTranslation } from "react-i18next";
import { Banknote, Hourglass, Receipt } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import RevenueChart from "@/components/shared/RevenueChart";
import RevenueTable from "@/features/accountant/reports/RevenueTable";
import { formatIQD } from "@/lib/utils";
import { useReports } from "./useReports";

export default function ReportsPage() {
  const { t } = useTranslation("accountant");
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
        title={t("reports.title")}
        subtitle={t("reports.subtitle")}
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Receipt} label={t("reports.stats.expected")} value={formatIQD(expected)} />
        <StatCard icon={Banknote} label={t("reports.stats.collected")} value={formatIQD(collected)} />
        <StatCard icon={Hourglass} label={t("reports.stats.uncollected")} value={formatIQD(uncollected)} />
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
