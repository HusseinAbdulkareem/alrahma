import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const branches = [
  { id: 1, name: "الفرع الرئيسي" },
  { id: 2, name: "الفرع الثاني" },
];

const initialDoctors = [
  {
    id: 1,
    name: "د. أحمد الكربلائي",
    specialty: "باطنية",
    phone: "07701234567",
    branchIds: [1],
    consultationFee: 25000,
    clinicShare: 5000,
    isActive: true,
  },
  {
    id: 2,
    name: "د. سارة الحسيني",
    specialty: "أطفال",
    phone: "07801234567",
    branchIds: [1, 2],
    consultationFee: 20000,
    clinicShare: 5000,
    isActive: true,
  },
  {
    id: 3,
    name: "د. علي الموسوي",
    specialty: "عظام",
    phone: "07901234567",
    branchIds: [2],
    consultationFee: 30000,
    clinicShare: 10000,
    isActive: false,
  },
];

export function useDoctors() {
  const [doctors, setDoctors] = useState(initialDoctors);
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
      toast.success("تم تعديل بيانات الطبيب");
    } else {
      setDoctors((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success("تمت إضافة الطبيب");
    }
    setFormOpen(false);
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (doctor) => setDeleteTarget(doctor);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteDoctor = () => {
    setDoctors((prev) => prev.filter((d) => d.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success("تم حذف الطبيب");
  };

  return {
    doctors,
    branches,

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
