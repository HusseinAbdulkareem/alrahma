import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import ServicesTable from "@/features/admin/services/ServicesTable";
import ServiceFormModal from "@/features/admin/services/ServiceFormModal";
import { useServices } from "./useServices";

export default function ServicesPage() {
  const {
    services,
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveService,
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteService,
  } = useServices();

  return (
    <div className="space-y-4">
      <PageHeader
        title="الخدمات والأسعار"
        subtitle={`إجمالي: ${services.length}`}
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 ml-2" />
            إضافة خدمة
          </Button>
        }
      />

      <ServicesTable
        services={services}
        onEdit={openEdit}
        onDelete={confirmDelete}
      />

      <ServiceFormModal
        open={formOpen}
        service={editTarget}
        onClose={closeForm}
        onSubmit={saveService}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title="حذف الخدمة"
        description={`هل تريد حذف ${deleteTarget?.name ?? ""}؟ الفواتير السابقة ما تتأثر.`}
        confirmLabel="حذف"
        onConfirm={deleteService}
        onCancel={cancelDelete}
      />
    </div>
  );
}
