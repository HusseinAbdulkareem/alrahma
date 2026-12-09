import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useAction, useApi } from "@/lib/query";

const ALL = "all";

export function useMedicines() {
  const [filters, setFilters] = useState({ search: "", status: ALL, page: 1 });
  // null = مغلقة، {} = دواء جديد، وإلا الدواء المعدَّل
  const [target, setTarget] = useState(null);
  const term = useDebounced(filters.search.trim());
  const { run, pending } = useAction();

  const query = useApi(
    "pharmacy/medicines",
    {
      search: term || undefined,
      status: filters.status === ALL ? undefined : filters.status,
      page: filters.page,
      perPage: 10,
    },
    { list: true },
  );
  const setFilter = (changes) => setFilters((prev) => ({ ...prev, page: 1, ...changes }));

  return {
    ALL,
    query,
    rows: query.data?.items ?? [],
    stats: query.data?.stats,
    pager: serverPager(query.data, (page) => setFilter({ page })),
    search: filters.search,
    setSearch: (search) => setFilter({ search }),
    statusFilter: filters.status,
    setStatusFilter: (status) => setFilter({ status }),
    pending,

    target,
    openForm: setTarget,
    closeForm: () => setTarget(null),
    save: (data) =>
      run({
        method: target?.id ? "put" : "post",
        url: target?.id ? `pharmacy/medicines/${target.id}` : "pharmacy/medicines",
        body: data,
        done: () => setTarget(null),
      }),
    // الإيقاف يخفي الدواء عن الأطباء دون حذفه من الوصفات القديمة
    toggleActive: (medicine) =>
      run({
        method: "put",
        url: `pharmacy/medicines/${medicine.id}`,
        body: {
          name: medicine.name,
          unitPrice: medicine.unitPrice,
          stock: medicine.stock,
          expiresAt: medicine.expiresAt,
          isActive: !medicine.isActive,
        },
      }),
  };
}
