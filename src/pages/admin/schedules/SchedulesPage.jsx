import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueryState from "@/components/shared/QueryState";
import SchedulesTable from "@/features/admin/schedules/SchedulesTable";
import ScheduleFormModal from "@/features/admin/schedules/ScheduleFormModal";
import { useSchedules } from "./useSchedules";

export default function SchedulesPage() {
  const { t } = useTranslation("admin");
  const {
    doctorsQuery,
    query,
    pending,
    doctorId,
    setDoctorId,
    doctors,
    doctorSchedules,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveSchedule,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSchedule,
  } = useSchedules();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("schedules.title")}
        subtitle={t("schedules.subtitle")}
        action={
          <Select value={doctorId} onValueChange={setDoctorId}>
            <SelectTrigger className="w-56" aria-label={t("schedules.doctor")}>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {doctors.map((d) => (
                <SelectItem key={d.id} value={String(d.id)}>
                  {d.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        }
      />

      <div className="flex items-center justify-between">
        <h2 className="text-lg font-bold">{t("schedules.week")}</h2>
        <Button onClick={openAdd} disabled={!doctorId}>
          <Plus className="h-4 w-4 me-2" />
          {t("schedules.add")}
        </Button>
      </div>

      <QueryState query={doctorId ? query : doctorsQuery}>
        <SchedulesTable
          schedules={doctorSchedules}
          onEdit={openEdit}
          onDelete={confirmDelete}
        />
      </QueryState>

      <ScheduleFormModal
        open={formOpen}
        schedule={editTarget}
        pending={pending}
        others={doctorSchedules.filter((s) => s.id !== editTarget?.id)}
        onClose={closeForm}
        onSubmit={saveSchedule}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("schedules.delete.title")}
        description={t("schedules.delete.description")}
        confirmLabel={t("schedules.delete.confirm")}
        onConfirm={deleteSchedule}
        onCancel={cancelDelete}
      />
    </div>
  );
}
