import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import DoctorsTable from "@/features/admin/doctors/DoctorsTable";
import DoctorFormModal from "@/features/admin/doctors/DoctorFormModal";
import { useDoctors } from "./useDoctors";

export default function DoctorsPage() {
  const {
    doctors,
    branches,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveDoctor,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
  } = useDoctors();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الأطباء"
        subtitle={`إجمالي: ${doctors.length}`}
        action={
          <Button onClick={openAdd}>
            <UserPlus className="h-4 w-4 ml-2" />
            إضافة طبيب
          </Button>
        }
      />

      <DoctorsTable
        doctors={doctors}
        branches={branches}
        onEdit={openEdit}
        onDelete={confirmDelete}
      />

      <DoctorFormModal
        open={formOpen}
        doctor={editTarget}
        branches={branches}
        onClose={closeForm}
        onSubmit={saveDoctor}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الطبيب"
        description={`هل تريد حذف ${deleteTarget?.name}؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف"
        onConfirm={deleteDoctor}
        onCancel={cancelDelete}
      />
    </div>
  );
}
