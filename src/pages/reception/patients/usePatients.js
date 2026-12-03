import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const initialPatients = [
  { id: 1, name: "حسين علي", phone: "07701112233", gender: "male", birthDate: "1988-03-14" },
  { id: 2, name: "زينب كاظم", phone: "07802223344", gender: "female", birthDate: "1995-07-02" },
  { id: 3, name: "محمد جاسم", phone: "07903334455", gender: "male", birthDate: "1972-11-25" },
  { id: 4, name: "فاطمة حسن", phone: "07714445566", gender: "female", birthDate: "2015-01-30" },
  { id: 5, name: "علي حسن", phone: "07714445566", gender: "male", birthDate: "2018-09-09" },
];

export function usePatients() {
  const [patients, setPatients] = useState(initialPatients);
  const [search, setSearch] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة

  const term = search.trim();
  const filtered = patients.filter(
    (p) => p.name.includes(term) || p.phone.includes(term),
  );

  // ── إضافة / تعديل (بدون حذف: الملف الطبي ما ينمسح) ──
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (patient) => {
    setEditTarget(patient);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const savePatient = (data) => {
    if (editTarget) {
      setPatients((prev) =>
        prev.map((p) => (p.id === editTarget.id ? { ...p, ...data } : p)),
      );
      toast.success(i18n.t("reception:patients.toast.updated"));
    } else {
      setPatients((prev) => [{ id: Date.now(), ...data }, ...prev]);
      toast.success(i18n.t("reception:patients.toast.added"));
    }
    setFormOpen(false);
  };

  return {
    patients: filtered,
    total: patients.length,
    search,
    setSearch,
    others: patients.filter((p) => p.id !== editTarget?.id),

    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    savePatient,
  };
}
