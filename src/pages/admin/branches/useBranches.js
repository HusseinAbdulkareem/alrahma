import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const initialBranches = [
  {
    id: 1,
    name: "الفرع الرئيسي",
    address: "كربلاء - شارع الإمام علي",
    phone: "07701110001",
    isActive: true,
  },
  {
    id: 2,
    name: "الفرع الثاني",
    address: "كربلاء - حي الحسين",
    phone: "07701110002",
    isActive: true,
  },
];

export function useBranches() {
  const [branches, setBranches] = useState(initialBranches);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  // ── إضافة / تعديل ─────────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (branch) => {
    setEditTarget(branch);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveBranch = (data) => {
    if (editTarget) {
      setBranches((prev) =>
        prev.map((b) => (b.id === editTarget.id ? { ...b, ...data } : b)),
      );
      toast.success("تم تعديل بيانات الفرع");
    } else {
      setBranches((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success("تمت إضافة الفرع");
    }
    setFormOpen(false);
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (branch) => setDeleteTarget(branch);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteBranch = () => {
    setBranches((prev) => prev.filter((b) => b.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("تم حذف الفرع");
  };

  return {
    branches,

    // Add / Edit
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveBranch,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteBranch,
  };
}
