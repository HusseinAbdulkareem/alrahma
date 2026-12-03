import { useTranslation } from "react-i18next";
import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StaffTable from "@/features/admin/staff/StaffTable";
import StaffFormModal from "@/features/admin/staff/StaffFormModal";
import { useStaff } from "./useStaff";

export default function StaffPage() {
  const { t } = useTranslation("admin");
  const {
    staff,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveStaff,
    toggleActive,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStaff,
  } = useStaff();

  return (
    <div className="space-y-4">
      <PageHeader
        title={t("staff.title")}
        subtitle={t("staff.total", { count: staff.length })}
        action={
          <Button onClick={openAdd}>
            <UserPlus className="h-4 w-4 me-2" />
            {t("staff.add")}
          </Button>
        }
      />

      <StaffTable
        staff={staff}
        onEdit={openEdit}
        onToggleActive={toggleActive}
        onDelete={confirmDelete}
      />

      <StaffFormModal
        open={formOpen}
        member={editTarget}
        onClose={closeForm}
        onSubmit={saveStaff}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("staff.delete.title")}
        description={t("staff.delete.description", { name: deleteTarget?.name ?? "" })}
        confirmLabel={t("staff.delete.confirm")}
        onConfirm={deleteStaff}
        onCancel={cancelDelete}
      />
    </div>
  );
}
