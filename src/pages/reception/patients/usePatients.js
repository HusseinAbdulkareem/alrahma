import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { patients as seedPatients } from "@/data";

export function usePatients() {
  const [patients, setPatients] = useState(seedPatients);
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
