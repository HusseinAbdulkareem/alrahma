import { CheckCircle2, Hourglass, CalendarClock, Stethoscope, UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import StatCard from "@/components/shared/StatCard";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueueTable from "@/features/reception/queue/QueueTable";
import WalkInModal from "@/features/reception/queue/WalkInModal";
import { formatIQD } from "@/lib/utils";
import { useQueue } from "./useQueue";

export default function QueuePage() {
  const {
    ALL,
    doctors,
    patients,
    doctorFilter,
    setDoctorFilter,
    rows,
    counts,
    checkIn,
    markEmergency,
    noShowTarget,
    confirmNoShow,
    cancelNoShow,
    markNoShow,
    payTarget,
    confirmPay,
    cancelPay,
    markPaid,
    walkInOpen,
    openWalkIn,
    closeWalkIn,
    saveWalkIn,
  } = useQueue();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الطابور"
        subtitle="مراجعو اليوم حسب الدور"
        action={
          <div className="flex gap-2">
            <Select value={doctorFilter} onValueChange={setDoctorFilter}>
              <SelectTrigger className="w-48" dir="rtl" aria-label="الطبيب">
                <SelectValue />
              </SelectTrigger>
              <SelectContent dir="rtl">
                <SelectItem value={ALL}>كل الأطباء</SelectItem>
                {doctors.map((d) => (
                  <SelectItem key={d.id} value={String(d.id)}>
                    {d.name}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            <Button onClick={openWalkIn}>
              <UserPlus className="h-4 w-4 ml-2" />
              مراجع بدون موعد
            </Button>
          </div>
        }
      />

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard icon={CalendarClock} label="محجوز لم يصل" value={counts.booked} />
        <StatCard icon={Hourglass} label="بالانتظار" value={counts.waiting} />
        <StatCard icon={Stethoscope} label="عند الطبيب" value={counts.inConsult} />
        <StatCard icon={CheckCircle2} label="انتهى" value={counts.done} />
      </div>

      <QueueTable
        rows={rows}
        onCheckIn={checkIn}
        onEmergency={markEmergency}
        onNoShow={confirmNoShow}
        onPay={confirmPay}
      />

      <WalkInModal
        open={walkInOpen}
        patients={patients}
        doctors={doctors}
        onClose={closeWalkIn}
        onSubmit={saveWalkIn}
      />

      <ConfirmDialog
        open={!!noShowTarget}
        title="تسجيل غياب"
        description={`تسجيل ${noShowTarget?.patient ?? ""} غائب؟ الغياب يُحسب عليه.`}
        confirmLabel="تسجيل الغياب"
        onConfirm={markNoShow}
        onCancel={cancelNoShow}
      />

      <ConfirmDialog
        open={!!payTarget}
        title="استلام الدفع"
        description={`استلام ${payTarget ? formatIQD(payTarget.doctor.fee) : ""} من ${payTarget?.patient ?? ""}؟`}
        confirmLabel="تأكيد الاستلام"
        variant="default"
        onConfirm={markPaid}
        onCancel={cancelPay}
      />
    </div>
  );
}
