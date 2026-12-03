import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const initialServices = [
  { id: 1, name: "تحليل سكر", category: "analysis", price: 5000, currency: "IQD", isActive: true },
  { id: 2, name: "تحليل دم شامل (CBC)", category: "analysis", price: 10000, currency: "IQD", isActive: true },
  { id: 3, name: "أشعة سينية - صدر", category: "xray", price: 15000, currency: "IQD", isActive: true },
  { id: 4, name: "تصوير بالموجات فوق الصوتية", category: "xray", price: 20, currency: "USD", isActive: true },
  { id: 5, name: "خياطة جرح صغير", category: "procedure", price: 25000, currency: "IQD", isActive: false },
];

export function useServices() {
  const [services, setServices] = useState(initialServices);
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
