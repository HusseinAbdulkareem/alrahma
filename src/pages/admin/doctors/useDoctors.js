import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { doctors as seedDoctors } from "@/data";

export function useDoctors() {
  const [doctors, setDoctors] = useState(seedDoctors);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── إضافة / تعديل ─────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (doctor) => {
    setEditTarget(doctor);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveDoctor = (data) => {
    if (editTarget) {
      setDoctors((prev) =>
        prev.map((d) => (d.id === editTarget.id ? { ...d, ...data } : d)),
      );
      toast.success(i18n.t("admin:doctors.toast.updated"));
    } else {
      setDoctors((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success(i18n.t("admin:doctors.toast.added"));
    }
    setFormOpen(false);
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (doctor) => setDeleteTarget(doctor);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteDoctor = () => {
    setDoctors((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(i18n.t("admin:doctors.toast.deleted"));
  };

  return {
    doctors,

    // Add / Edit
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveDoctor,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
  };
}
