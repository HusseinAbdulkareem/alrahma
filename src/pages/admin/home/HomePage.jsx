import { CalendarCheck, Users, Wallet, Hourglass } from "lucide-react";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import RevenueChart from "@/features/admin/home/RevenueChart";
import TodayDoctorsTable from "@/features/admin/home/TodayDoctorsTable";
import NoShowList from "@/features/admin/home/NoShowList";
import { formatIQD } from "@/lib/utils";
import { useHome } from "./useHome";

export default function HomePage() {
  const {
    stats,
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
        title="مجمع الرحمة الطبي"
        subtitle="ملخص اليوم"
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={Users} label="مرضى اليوم" value={stats.patients} />
        <StatCard
          icon={CalendarCheck}
          label="مواعيد محجوزة"
          value={stats.booked}
        />
        <StatCard
          icon={Hourglass}
          label="بالطابور الآن"
          value={stats.waiting}
        />
        <StatCard
          icon={Wallet}
          label="المدفوع فعلًا"
          value={formatIQD(stats.collected)}
          hint={`من أصل ${formatIQD(stats.expected)}`}
        />
      </div>

      <RevenueChart
        series={revenueSeries}
        expected={revenueExpected}
        collected={revenueCollected}
        period={revenuePeriod}
        periods={revenuePeriods}
        onPeriodChange={setRevenuePeriod}
      />

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodayDoctorsTable rows={rows} />
        </div>
        <NoShowList patients={noShowPatients} />
      </div>
    </div>
  );
}
