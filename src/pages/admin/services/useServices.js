import { useState } from "react";
import { useAction, useApi, usePolicies } from "@/lib/query";

export function useServices() {
  const query = useApi("admin/services");
  const policies = usePolicies();
  const { run, pending } = useAction();
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);

  const openAdd = () => {
    setEditTarget(null);
    setFormOpen(true);
  };
  const openEdit = (service) => {
    setEditTarget(service);
    setFormOpen(true);
  };
  const closeForm = () => setFormOpen(false);

  const saveService = (body) =>
    run({
      method: editTarget ? "put" : "post",
      url: editTarget ? `admin/services/${editTarget.id}` : "admin/services",
      body,
      done: closeForm,
    });

  const confirmDelete = (service) => setDeleteTarget(service);
  const cancelDelete = () => setDeleteTarget(null);
  const deleteService = () => {
    run({ method: "delete", url: `admin/services/${deleteTarget.id}` });
    setDeleteTarget(null);
  };

  return {
    query,
    pending,
    services: query.data ?? [],
    usdRateMissing: policies?.usdRate === 0,
    usdRate: policies?.usdRate ?? 0,

    formOpen,
    editTarget,
    openAdd,
    openEdit,
    closeForm,
    saveService,

    deleteTarget,
    confirmDelete,
    cancelDelete,
    deleteService,
  };
}
