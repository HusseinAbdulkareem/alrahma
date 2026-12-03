import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { staff as seedStaff } from "@/data";

export function useStaff() {
  const [staff, setStaff] = useState(seedStaff);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── إضافة / تعديل ─────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (member) => {
    setEditTarget(member);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveStaff = (formData) => {
    // كلمة المرور ما تنحفظ بالواجهة، الباك إند هو اللي يتعامل وياها
    const data = { ...formData };
    delete data.password;
    if (editTarget) {
      setStaff((prev) =>
        prev.map((s) => (s.id === editTarget.id ? { ...s, ...data } : s)),
      );
      toast.success(i18n.t("admin:staff.toast.updated"));
    } else {
      setStaff((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success(i18n.t("admin:staff.toast.added"));
    }
    setFormOpen(false);
  };

  // ── تفعيل / تعطيل سريع ────────────────────────
  const toggleActive = (member) => {
    setStaff((prev) =>
      prev.map((s) =>
        s.id === member.id ? { ...s, isActive: !s.isActive } : s,
      ),
    );
    toast.success(member.isActive ? i18n.t("admin:staff.toast.disabled") : i18n.t("admin:staff.toast.enabled"));
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (member) => setDeleteTarget(member);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteStaff = () => {
    setStaff((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(i18n.t("admin:staff.toast.deleted"));
  };

  return {
    staff,

    // Add / Edit
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveStaff,

    toggleActive,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStaff,
  };
}
