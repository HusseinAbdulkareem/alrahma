import { CalendarCheck, Users, Wallet, Hourglass } from "lucide-react";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/features/admin/home/StatCard";
import TodayDoctorsTable from "@/features/admin/home/TodayDoctorsTable";
import NoShowList from "@/features/admin/home/NoShowList";
import { formatIQD } from "@/lib/utils";
import { useHome } from "./useHome";

export default function HomePage() {
  const { branch, setBranch, branchOptions, stats, rows, noShowPatients } =
    useHome();

  return (
    <div className="space-y-4">
      <PageHeader
        title="مجمع الرحمة الطبي"
        subtitle="ملخص اليوم"
        action={
          <Select value={branch} onValueChange={setBranch}>
            <SelectTrigger className="w-44" dir="rtl" aria-label="الفرع">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
              <SelectItem value="all">كل الفروع</SelectItem>
              {branchOptions.map((b) => (
                <SelectItem key={b.id} value={String(b.id)}>
                  {b.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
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

      <div className="grid grid-cols-1 gap-4 lg:grid-cols-3">
        <div className="lg:col-span-2">
          <TodayDoctorsTable rows={rows} branches={branchOptions} />
        </div>
        <NoShowList patients={noShowPatients} />
      </div>
    </div>
  );
}
