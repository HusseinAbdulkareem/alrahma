import { useTranslation } from "react-i18next";
import { CalendarCheck, Pill, Users, Wallet, Hourglass } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import QueryState from "@/components/shared/QueryState";
import StatCard from "@/components/shared/StatCard";
import RevenueChart from "@/components/shared/RevenueChart";
import TodayDoctorsTable from "@/features/admin/home/TodayDoctorsTable";
import NoShowList from "@/features/admin/home/NoShowList";
import { formatIQD } from "@/lib/utils";
import { useHome } from "./useHome";

export default function HomePage() {
  const { t } = useTranslation("admin");
  const {
    query,
    stats,
    revenue,
    revenuePeriod,
    setRevenuePeriod,
    revenuePeriods,
    revenueSeries,
    revenueExpected,
    revenueCollected,
    rows,
    noShowPatients,
  } = useHome();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("home.title")}
        subtitle={t("home.subtitle")}
      />

      <QueryState query={query}>
        <div className="space-y-4">
          <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-5">
            <StatCard icon={Users} label={t("home.stats.patients")} value={stats.patients} />
            <StatCard
              icon={CalendarCheck}
              label={t("home.stats.booked")}
              value={stats.booked}
            />
            <StatCard
              icon={Hourglass}
              label={t("home.stats.waiting")}
              value={stats.waiting}
            />
            <StatCard
              icon={Wallet}
              label={t("home.stats.collected")}
              value={formatIQD(stats.collected)}
              hint={t("home.stats.outOf", { amount: formatIQD(stats.expected) })}
            />
            <StatCard icon={Pill} label={t("home.stats.pharmacy")} value={formatIQD(stats.pharmacy)} />
          </div>

          <QueryState query={revenue}>
            <RevenueChart
              series={revenueSeries}
              expected={revenueExpected}
              collected={revenueCollected}
              period={revenuePeriod}
              periods={revenuePeriods}
              onPeriodChange={setRevenuePeriod}
            />
          </QueryState>

          <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
            <div className="lg:col-span-2">
              <TodayDoctorsTable rows={rows} />
            </div>
            <NoShowList patients={noShowPatients} />
          </div>
        </div>
      </QueryState>
    </div>
  );
}
