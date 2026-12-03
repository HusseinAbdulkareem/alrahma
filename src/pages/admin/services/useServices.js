import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { services as seedServices } from "@/data";

export function useServices() {
  const [services, setServices] = useState(seedServices);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── إضافة / تعديل ─────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (service) => {
    setEditTarget(service);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveService = (data) => {
    if (editTarget) {
      setServices((prev) =>
        prev.map((s) => (s.id === editTarget.id ? { ...s, ...data } : s)),
      );
      toast.success(i18n.t("admin:services.toast.updated"));
    } else {
      setServices((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success(i18n.t("admin:services.toast.added"));
    }
    setFormOpen(false);
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (service) => setDeleteTarget(service);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteService = () => {
    setServices((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(i18n.t("admin:services.toast.deleted"));
  };

  return {
    services,

    // Add / Edit
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveService,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteService,
  };
}
