import { CheckCircle2, Clock, Pill } from "lucide-react";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import DispenseModal from "@/features/pharmacy/prescriptions/DispenseModal";
import PrescriptionsTable from "@/features/pharmacy/prescriptions/PrescriptionsTable";
import { statuses } from "./schema";
import { usePrescriptions } from "./usePrescriptions";

export default function PrescriptionsPage() {
  const {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    rows,
    target,
    openPrescription,
    closePrescription,
    dispense,
  } = usePrescriptions();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الوصفات"
        subtitle="استلام الوصفات وتسجيل الأدوية المصروفة"
        action={
          <div className="flex flex-wrap gap-2">
            <Input
              className="w-56"
              placeholder="ابحث باسم المريض أو رقم الوصفة"
              aria-label="بحث"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-44" dir="rtl" aria-label="الحالة">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value={ALL}>كل الحالات</SelectItem>
                {Object.entries(statuses).map(([value, s]) => (
                  <SelectItem key={value} value={value}>
                    {s.label}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <StatCard icon={Pill} label="بانتظار الصرف" value={stats.ready} />
        <StatCard icon={CheckCircle2} label="مصروفة" value={stats.dispensed} />
        <StatCard icon={Clock} label="منتهية الصلاحية" value={stats.expired} />
      </div>

      <PrescriptionsTable rows={rows} onOpen={openPrescription} />

      <DispenseModal target={target} onClose={closePrescription} onSubmit={dispense} />
    </div>
  );
}
