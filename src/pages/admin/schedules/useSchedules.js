import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { days } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
export const doctorOptions = [
  { id: 1, name: "د. أحمد الكربلائي", newVisitMinutes: 30, followUpMinutes: 15 },
  { id: 2, name: "د. سارة الحسيني", newVisitMinutes: 20, followUpMinutes: 10 },
  { id: 3, name: "د. علي الموسوي", newVisitMinutes: 30, followUpMinutes: 15 },
];

export const initialSchedules = [
  { id: 1, doctorId: 1, day: "sat", from: "09:00", to: "13:00" },
  { id: 2, doctorId: 1, day: "mon", from: "16:00", to: "20:00" },
  { id: 3, doctorId: 2, day: "sun", from: "09:00", to: "13:00" },
  { id: 4, doctorId: 2, day: "tue", from: "16:00", to: "20:00" },
  { id: 5, doctorId: 3, day: "wed", from: "10:00", to: "14:00" },
];

const dayOrder = (day) => days.findIndex((d) => d.value === day);

export function useSchedules() {
  const [doctorId, setDoctorId] = useState(String(doctorOptions[0].id));
  const [schedules, setSchedules] = useState(initialSchedules);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);

  const doctor = doctorOptions.find((d) => d.id === Number(doctorId));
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
    doctors: doctorOptions,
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
