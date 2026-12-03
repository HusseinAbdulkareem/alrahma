import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const initialStaff = [
  { id: 1, name: "زينب حسن", phone: "07711112222", role: "reception", isActive: true },
  { id: 2, name: "مصطفى كاظم", phone: "07722223333", role: "lab", isActive: true },
  { id: 3, name: "نور الهدى علي", phone: "07733334444", role: "pharmacy", isActive: true },
  { id: 4, name: "حيدر جاسم", phone: "07744445555", role: "accountant", isActive: false },
];

export function useStaff() {
  const [staff, setStaff] = useState(initialStaff);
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
