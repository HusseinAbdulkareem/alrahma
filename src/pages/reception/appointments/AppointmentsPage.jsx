import { useTranslation } from "react-i18next";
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
import DatePicker from "@/components/shared/DatePicker";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import AppointmentsTable from "@/features/reception/appointments/AppointmentsTable";
import RescheduleModal from "@/features/reception/appointments/RescheduleModal";
import DoctorAbsenceModal from "@/features/reception/appointments/DoctorAbsenceModal";
import { useAppointments } from "./useAppointments";

export default function AppointmentsPage() {
  const { t } = useTranslation("reception");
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
        title={t("appointments.title")}
        subtitle={t("appointments.count", { count: rows.length })}
        action={
          <Button variant="outline" onClick={openAbsence}>
            <BellRing className="h-4 w-4 me-2" />
            {t("appointments.absenceBtn")}
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Select value={doctorFilter} onValueChange={setDoctorFilter}>
          <SelectTrigger className="w-48" aria-label={t("appointments.doctor")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={ALL}>{t("appointments.allDoctors")}</SelectItem>
            {doctors.map((d) => (
              <SelectItem key={d.id} value={String(d.id)}>
                {d.name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <DatePicker
          className="w-44"
          aria-label={t("appointments.date")}
          placeholder={t("appointments.date")}
          value={dateFilter}
          onChange={setDateFilter}
        />
        {dateFilter && (
          <Button variant="ghost" onClick={() => setDateFilter("")}>
            {t("appointments.allDates")}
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
        title={t("appointments.cancel.title")}
        description={t("appointments.cancel.description", { patient: cancelTarget?.patient ?? "", message: cancelMessage })}
        confirmLabel={t("appointments.cancel.title")}
        onConfirm={cancelAppointment}
        onCancel={closeCancel}
      />
    </div>
  );
}
