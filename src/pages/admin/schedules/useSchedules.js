import { useState } from "react";
import { useAction, useApi } from "@/lib/query";

export function useSchedules() {
  const [selected, setSelected] = useState("");
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const [deleteTarget, setDeleteTarget] = useState(null);
  const { run, pending } = useAction();

  const doctorsQuery = useApi("admin/doctors");
  const doctors = doctorsQuery.data ?? [];
  const doctorId = selected || String(doctors[0]?.id ?? "");
  // الخادم يرتّب الدوام من السبت
  const query = useApi(`admin/doctors/${doctorId}/schedules`, undefined, {
    enabled: doctorId !== "",
  });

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

  const saveSchedule = (body) =>
    run({
      method: editTarget ? "put" : "post",
      url: editTarget
        ? `admin/schedules/${editTarget.id}`
        : `admin/doctors/${doctorId}/schedules`,
      body,
      done: closeForm,
    });

  // ── حذف ───────────────────────────────────────
  const confirmDelete = (schedule) => setDeleteTarget(schedule);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteSchedule = () => {
    run({ method: "delete", url: `admin/schedules/${deleteTarget.id}` });
    setDeleteTarget(null);
  };

  return {
    doctorsQuery,
    query,
    pending,
    doctorId,
    setDoctorId: setSelected,
    doctors,
    doctorSchedules: query.data ?? [],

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
