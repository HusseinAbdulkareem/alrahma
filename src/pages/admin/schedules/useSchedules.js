import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { doctors, schedules as seedSchedules } from "@/data";
import { days } from "./schema";

const dayOrder = (day) => days.findIndex((d) => d.value === day);

export function useSchedules() {
  const [doctorId, setDoctorId] = useState(String(doctors[0].id));
  const [schedules, setSchedules] = useState(seedSchedules);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  const doctor = doctors.find((d) => d.id === Number(doctorId));
  const doctorSchedules = schedules
    .filter((s) => s.doctorId === doctor.id)
    .sort((a, b) => dayOrder(a.day) - dayOrder(b.day) || a.from.localeCompare(b.from));

  // ── إضافة / تعديل دوام ────────────────────────
  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (schedule) => {
    setEditTarget(schedule);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveSchedule = (data) => {
    if (editTarget) {
      setSchedules((prev) =>
        prev.map((s) => (s.id === editTarget.id ? { ...s, ...data } : s)),
      );
      toast.success(i18n.t("admin:schedules.toast.updated"));
    } else {
      setSchedules((prev) => [...prev, { id: Date.now(), doctorId: doctor.id, ...data }]);
      toast.success(i18n.t("admin:schedules.toast.added"));
    }
    setFormOpen(false);
  };

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (schedule) => setDeleteTarget(schedule);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteSchedule = () => {
    setSchedules((prev) => prev.filter((s) => s.id !== deleteTarget.id));
    setDeleteTarget(null);
    toast.success(i18n.t("admin:schedules.toast.deleted"));
  };

  return {
    doctorId,
    setDoctorId,
    doctors: doctors,
    doctorSchedules,

    // Add / Edit
    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveSchedule,

    // Delete
    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteSchedule,
  };
}
