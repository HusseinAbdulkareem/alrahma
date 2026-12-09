import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useAction, useApi } from "@/lib/query";

export function usePatients() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [formOpen, setFormOpen] = useState(false);
  const [editTarget, setEditTarget] = useState(null); // null = إضافة
  const term = useDebounced(search.trim());
  const { run, pending } = useAction();

  const query = useApi("reception/patients", { search: term, page, perPage: 10 }, { list: true });

  const openForm = (patient) => {
    setEditTarget(patient);
    setFormOpen(true);
  };

  return {
    query,
    patients: query.data?.items ?? [],
    pager: serverPager(query.data, setPage),
    total: query.data?.total ?? 0,
    search,
    setSearch: (value) => {
      setSearch(value);
      setPage(1);
    },
    pending,

    // إضافة وتعديل فقط: الملف الطبي لا يُحذف
    formOpen,
    editTarget,
    openAdd: () => openForm(null),
    openEdit: openForm,
    closeForm: () => setFormOpen(false),
    savePatient: (data) =>
      run({
        method: editTarget ? "put" : "post",
        url: editTarget ? `reception/patients/${editTarget.id}` : "reception/patients",
        body: data,
        done: () => setFormOpen(false),
      }),
  };
}
