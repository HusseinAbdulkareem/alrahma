import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import BranchesTable from "@/features/admin/branches/BranchesTable";
import BranchFormModal from "@/features/admin/branches/BranchFormModal";
import { useBranches } from "./useBranches";

export default function BranchesPage() {
  const {
    branches,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveBranch,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteBranch,
  } = useBranches();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الفروع"
        subtitle={`إجمالي: ${branches.length}`}
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة فرع
          </Button>
        }
      />

      <BranchesTable
        branches={branches}
        onEdit={openEdit}
        onDelete={confirmDelete}
      />

      <BranchFormModal
        open={formOpen}
        branch={editTarget}
        onClose={closeForm}
        onSubmit={saveBranch}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الفرع"
        description={`هل تريد حذف ${deleteTarget?.name}؟ لا يمكن التراجع عن هذا الإجراء.`}
        confirmLabel="حذف"
        onConfirm={deleteBranch}
        onCancel={cancelDelete}
      />
    </div>
  );
}
