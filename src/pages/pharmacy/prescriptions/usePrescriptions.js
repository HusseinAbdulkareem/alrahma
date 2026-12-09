import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useAction, useApi } from "@/lib/query";

const ALL = "all";

// ترى الصيدلية الوصفة فقط: لا تشخيص ولا ملف طبياً. حالة الوصفة وصلاحيتها يحددها الخادم
export function usePrescriptions() {
  const [filters, setFilters] = useState({ search: "", status: ALL, page: 1 });
  const [target, setTarget] = useState(null);
  const term = useDebounced(filters.search.trim());
  const { run, pending } = useAction();

  const query = useApi(
    "pharmacy/prescriptions",
    {
      search: term || undefined,
      status: filters.status === ALL ? undefined : filters.status,
      page: filters.page,
      perPage: 10,
    },
    { list: true, refetchInterval: 20000 },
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
    openPrescription: setTarget,
    closePrescription: () => setTarget(null),
    // تصحيح خطأ الصرف: تُلغى آخر دفعة بسبب مكتوب ويعود المخزون
    revert: (dispenseId, reason) =>
      run({
        url: `pharmacy/prescriptions/${target.id}/dispenses/${dispenseId}/revert`,
        body: { reason },
        done: () => setTarget(null),
      }),
    dispense: ({ quantities, prices, close }) =>
      run({
        url: `pharmacy/prescriptions/${target.id}/dispense`,
        body: {
          items: Object.entries(quantities).map(([id, qty]) => ({ id: Number(id), qty, price: prices[id] })),
          close,
        },
        done: () => setTarget(null),
      }),
  };
}
