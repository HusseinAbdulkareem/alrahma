import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useAction, useApi } from "@/lib/query";

const ALL = "all";

// يرى المختبر طلب التحليل فقط: لا تشخيص ولا ملف طبياً
export function useLabRequests() {
  const [filters, setFilters] = useState({ search: "", status: ALL, page: 1 });
  const [resultTarget, setResultTarget] = useState(null);
  const [confirmTarget, setConfirmTarget] = useState(null);
  const [cancelTarget, setCancelTarget] = useState(null);
  const [newOpen, setNewOpen] = useState(false);
  const term = useDebounced(filters.search.trim());
  const { run, pending } = useAction();

  const query = useApi(
    "lab/requests",
    {
      search: term || undefined,
      status: filters.status === ALL ? undefined : filters.status,
      page: filters.page,
      perPage: 10,
    },
    { list: true, refetchInterval: 30000 },
  );
  const options = useApi("lab/options", undefined, { enabled: newOpen }).data;
  const setFilter = (changes) => setFilters((prev) => ({ ...prev, page: 1, ...changes }));

  // الملف يُرسل مع الطلب نفسه (multipart)
  const saveResult = ({ value, file, reason }) => {
    const body = new FormData();
    if (resultTarget.test.kind === "number") body.append("value", value);
    else body.append("file", file);
    if (reason) body.append("reason", reason);
    run({ url: `lab/requests/${resultTarget.id}/result`, body, done: () => setResultTarget(null) });
  };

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

    resultTarget,
    openResult: setResultTarget,
    closeResult: () => setResultTarget(null),
    saveResult,

    newOpen,
    options,
    openNew: () => setNewOpen(true),
    closeNew: () => setNewOpen(false),
    saveNew: (data) => run({ url: "lab/requests", body: data, done: () => setNewOpen(false) }),

    // بعد التأكيد تظهر للطبيب والمريض
    confirmTarget,
    confirmResult: setConfirmTarget,
    cancelConfirm: () => setConfirmTarget(null),
    markConfirmed: () => {
      run({ url: `lab/requests/${confirmTarget.id}/confirm` });
      setConfirmTarget(null);
    },

    cancelTarget,
    askCancel: setCancelTarget,
    closeCancel: () => setCancelTarget(null),
    cancelRequest: () => {
      run({ url: `lab/requests/${cancelTarget.id}/cancel` });
      setCancelTarget(null);
    },
  };
}
