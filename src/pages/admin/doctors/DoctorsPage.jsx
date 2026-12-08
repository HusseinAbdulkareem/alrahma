import { useTranslation } from "react-i18next";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueryState from "@/components/shared/QueryState";
import DoctorsTable from "@/features/admin/doctors/DoctorsTable";
import DoctorFormModal from "@/features/admin/doctors/DoctorFormModal";
import { useDoctors } from "./useDoctors";

export default function DoctorsPage() {
  const { t } = useTranslation("admin");
  const {
    query,
    pending,
    doctors,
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
        title={t("doctors.title")}
        subtitle={t("doctors.total", { count: doctors.length })}
        action={
          <Button onClick={openAdd}>
            <UserPlus className="h-4 w-4 me-2" />
            {t("doctors.add")}
          </Button>
        }
      />

      <QueryState query={query}>
        <DoctorsTable
          doctors={doctors}
          onEdit={openEdit}
          onDelete={confirmDelete}
        />
      </QueryState>

      <DoctorFormModal
        open={formOpen}
        doctor={editTarget}
        pending={pending}
        onClose={closeForm}
        onSubmit={saveDoctor}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("doctors.delete.title")}
        description={t("doctors.delete.description", { name: deleteTarget?.name ?? "" })}
        confirmLabel={t("doctors.delete.confirm")}
        onConfirm={deleteDoctor}
        onCancel={cancelDelete}
      />
    </div>
  );
}
