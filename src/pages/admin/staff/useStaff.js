import { useState } from "react";
import { useAction, useApi } from "@/lib/query";

export function useStaff() {
  const query = useApi("admin/staff");
  const { run, pending } = useAction();
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (member) => {
    setEditTarget(member);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveStaff = (body) =>
    run({
      method: editTarget ? "put" : "post",
      url: editTarget ? `admin/staff/${editTarget.id}` : "admin/staff",
      body,
      done: closeForm,
    });

  const toggleActive = ({ id, name, phone, role, isActive }) =>
    run({
      method: "put",
      url: `admin/staff/${id}`,
      body: { name, phone, role, isActive: !isActive },
    });

  const confirmDelete = (member) => setDeleteTarget(member);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteStaff = () => {
    run({ method: "delete", url: `admin/staff/${deleteTarget.id}` });
    setDeleteTarget(null);
  };

  return {
    query,
    pending,
    staff: query.data ?? [],

    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveStaff,

    toggleActive,

    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteStaff,
  };
}
