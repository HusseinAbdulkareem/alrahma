import { useState } from "react";
import { useAction, useApi } from "@/lib/query";

export function useDoctors() {
  const query = useApi("admin/doctors");
  const { run, pending } = useAction();
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (doctor) => {
    setEditTarget(doctor);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveDoctor = (body) =>
    run({
      method: editTarget ? "put" : "post",
      url: editTarget ? `admin/doctors/${editTarget.id}` : "admin/doctors",
      body,
      done: closeForm,
    });

  const confirmDelete = (doctor) => setDeleteTarget(doctor);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteDoctor = () => {
    run({ method: "delete", url: `admin/doctors/${deleteTarget.id}` });
    setDeleteTarget(null);
  };

  return {
    query,
    pending,
    doctors: query.data ?? [],

    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveDoctor,

    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteDoctor,
  };
}
