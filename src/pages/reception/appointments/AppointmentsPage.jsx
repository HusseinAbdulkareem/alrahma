import { useTranslation } from "react-i18next";
import { BellRing } from "lucide-react";
import { Button } from "@/components/ui/button";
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
import QueryState from "@/components/shared/QueryState";
import AppointmentsTable from "@/features/reception/appointments/AppointmentsTable";
import RescheduleModal from "@/features/reception/appointments/RescheduleModal";
import DoctorAbsenceModal from "@/features/reception/appointments/DoctorAbsenceModal";
import CallListDialog from "@/features/reception/appointments/CallListDialog";
import { useAppointments } from "./useAppointments";

export default function AppointmentsPage() {
  const { t } = useTranslation("reception");
  const page = useAppointments();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("appointments.title")}
        subtitle={t("appointments.count", { count: page.total })}
        action={
          <Button variant="outline" onClick={page.openAbsence}>
            <BellRing className="h-4 w-4 me-2" />
            {t("appointments.absenceBtn")}
          </Button>
        }
      />

      <div className="flex flex-wrap gap-2">
        <Select value={page.doctorFilter} onValueChange={page.setDoctorFilter}>
          <SelectTrigger className="w-48" aria-label={t("appointments.doctor")}>
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value={page.ALL}>{t("appointments.allDoctors")}</SelectItem>
            {page.doctors.map((d) => (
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
          value={page.dateFilter}
          onChange={page.setDateFilter}
        />
        {page.dateFilter && (
          <Button variant="ghost" onClick={() => page.setDateFilter("")}>
            {t("appointments.upcoming")}
          </Button>
        )}
      </div>

      <QueryState query={page.query}>
        <AppointmentsTable
          rows={page.rows}
          pager={page.pager}
          onReschedule={page.openReschedule}
          onCancel={page.confirmCancel}
        />
      </QueryState>

      <RescheduleModal
        appointment={page.rescheduleTarget}
        pending={page.pending}
        onClose={page.closeReschedule}
        onSubmit={page.saveReschedule}
      />

      <DoctorAbsenceModal
        open={page.absenceOpen}
        doctors={page.doctors}
        pending={page.pending}
        onClose={page.closeAbsence}
        onSubmit={page.notifyPatients}
      />

      <CallListDialog patients={page.callList} onClose={page.closeCallList} />

      <ConfirmDialog
        open={!!page.cancelTarget}
        title={t("appointments.cancel.title")}
        description={t("appointments.cancel.description", {
          patient: page.cancelTarget?.patient ?? "",
          message: page.cancelMessage,
        })}
        confirmLabel={t("appointments.cancel.title")}
        onConfirm={page.cancelAppointment}
        onCancel={page.closeCancel}
      />
    </div>
  );
}
