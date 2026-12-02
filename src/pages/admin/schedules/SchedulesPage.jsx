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
import SchedulesTable from "@/features/admin/schedules/SchedulesTable";
import ScheduleFormModal from "@/features/admin/schedules/ScheduleFormModal";
import { useSchedules } from "./useSchedules";

export default function SchedulesPage() {
  const {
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
        title="جداول الدوام"
        subtitle="حدد أيام ومواعيد دوام كل طبيب"
        action={
          <Select value={doctorId} onValueChange={setDoctorId}>
            <SelectTrigger className="w-56" dir="rtl" aria-label="الطبيب">
              <SelectValue />
            </SelectTrigger>
            <SelectContent dir="rtl">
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
        <h2 className="text-lg font-bold">دوام الأسبوع</h2>
        <Button onClick={openAdd}>
          <Plus className="h-4 w-4 ml-2" />
          إضافة دوام
        </Button>
      </div>

      <SchedulesTable
        schedules={doctorSchedules}
        onEdit={openEdit}
        onDelete={confirmDelete}
      />

      <ScheduleFormModal
        open={formOpen}
        schedule={editTarget}
        others={doctorSchedules.filter((s) => s.id !== editTarget?.id)}
        onClose={closeForm}
        onSubmit={saveSchedule}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الدوام"
        description="هل تريد حذف هذا الدوام؟ المواعيد المحجوزة فيه تحتاج متابعة."
        confirmLabel="حذف"
        onConfirm={deleteSchedule}
        onCancel={cancelDelete}
      />
    </div>
  );
}
