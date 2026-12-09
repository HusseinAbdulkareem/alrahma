import { useTranslation } from "react-i18next";
import { Plus } from "lucide-react";
import { Button } from "@/components/ui/button";
import PageHeader from "@/components/shared/PageHeader";
import ConfirmDialog from "@/components/shared/ConfirmDialog";
import QueryState from "@/components/shared/QueryState";
import ServicesTable from "@/features/admin/services/ServicesTable";
import ServiceFormModal from "@/features/admin/services/ServiceFormModal";
import { useServices } from "./useServices";

export default function ServicesPage() {
  const { t } = useTranslation("admin");
  const {
    query,
    pending,
    services,
    usdRateMissing,
    usdRate,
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
        title={t("services.title")}
        subtitle={t("services.total", { count: services.length })}
        action={
          <Button onClick={openAdd}>
            <Plus className="h-4 w-4 me-2" />
            {t("services.add")}
          </Button>
        }
      />

      <QueryState query={query}>
        <ServicesTable
          services={services}
          onEdit={openEdit}
          onDelete={confirmDelete}
        />
      </QueryState>

      <ServiceFormModal
        open={formOpen}
        service={editTarget}
        pending={pending}
        usdRateMissing={usdRateMissing}
        usdRate={usdRate}
        onClose={closeForm}
        onSubmit={saveService}
      />

      <ConfirmDialog
        open={!!deleteTarget}
        title={t("services.delete.title")}
        description={t("services.delete.description", { name: deleteTarget?.name ?? "" })}
        confirmLabel={t("services.delete.confirm")}
        onConfirm={deleteService}
        onCancel={cancelDelete}
      />
    </div>
  );
}
