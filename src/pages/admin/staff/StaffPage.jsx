import { UserPlus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import StaffTable from "@/features/admin/staff/StaffTable";
import StaffFormModal from "@/features/admin/staff/StaffFormModal";
import { useStaff } from "./useStaff";

export default function StaffPage() {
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
        title="الموظفون والصلاحيات"
        subtitle={`إجمالي: ${staff.length}`}
        action={
          <Button onClick={openAdd}>
            <UserPlus className="h-4 w-4 ml-2" />
            إضافة موظف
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
        title="حذف الحساب"
        description={`هل تريد حذف حساب ${deleteTarget?.name ?? ""}؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف"
        onConfirm={deleteStaff}
        onCancel={cancelDelete}
      />
    </div>
  );
}
