import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import AppointmentsTable from "@/features/reception/appointments/AppointmentsTable";
import RescheduleModal from "@/features/reception/appointments/RescheduleModal";
import DoctorAbsenceModal from "@/features/reception/appointments/DoctorAbsenceModal";
import { useAppointments } from "./useAppointments";

export default function AppointmentsPage() {
  const {
    ALL,
    doctors,
    rows,
    doctorFilter,
    setDoctorFilter,
    dateFilter,
    setDateFilter,
    getSlots,
    rescheduleTarget,
    openReschedule,
    closeReschedule,
    saveReschedule,
    cancelTarget,
    cancelMessage,
    confirmCancel,
    closeCancel,
    cancelAppointment,
    absenceOpen,
    openAbsence,
    closeAbsence,
    affectedBy,
    notifyPatients,
  } = useAppointments();

  return (
    <div className="space-y-4">
      <PageHeader
        title="المواعيد"
        subtitle={`عدد المواعيد: ${rows.length}`}
        action={
          <Button variant="outline" onClick={openAbsence}>
            <BellRing className="h-4 w-4 ml-2" />
            تأخر أو غياب طبيب
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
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
        <Input
          type="date"
          dir="ltr"
          className="w-44 text-right"
          aria-label="التاريخ"
          value={dateFilter}
          onChange={(e) => setDateFilter(e.target.value)}
        />
        {dateFilter && (
          <Button variant="ghost" onClick={() => setDateFilter("")}>
            كل التواريخ
          </Button>
        )}
      </div>

      <AppointmentsTable
        rows={rows}
        onReschedule={openReschedule}
        onCancel={confirmCancel}
      />

      <RescheduleModal
        appointment={rescheduleTarget}
        getSlots={getSlots}
        onClose={closeReschedule}
        onSubmit={saveReschedule}
      />

      <DoctorAbsenceModal
        open={absenceOpen}
        doctors={doctors}
        affectedBy={affectedBy}
        onClose={closeAbsence}
        onSubmit={notifyPatients}
      />

      <ConfirmDialog
        open={!!cancelTarget}
        title="إلغاء الموعد"
        description={`إلغاء موعد ${cancelTarget?.patient ?? ""}؟ ${cancelMessage}`}
        confirmLabel="إلغاء الموعد"
        onConfirm={cancelAppointment}
        onCancel={closeCancel}
      />
    </div>
  );
}
