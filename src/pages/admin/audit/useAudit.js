import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useApi } from "@/lib/query";

const ALL = "all";
const PER_PAGE = 15;

export function useAudit() {
  const [tab, setTab] = useState("operations");
  const [actionFilter, setActionFilter] = useState(ALL);
  const [userFilter, setUserFilter] = useState(ALL);
  const [patientSearch, setPatientSearch] = useState("");
  const [page, setPage] = useState(1);
  const [filePage, setFilePage] = useState(1);
  const search = useDebounced(patientSearch.trim());

  const operations = useApi(
    "admin/audit",
    {
      action: actionFilter === ALL ? undefined : actionFilter,
      user: userFilter === ALL ? undefined : userFilter,
      page,
      perPage: PER_PAGE,
    },
    { list: true },
  );
  const files = useApi(
    "admin/file-access",
    { search: search || undefined, page: filePage, perPage: PER_PAGE },
    { list: true, enabled: tab === "files" },
  );

  // أي تغيير في التصفية يعيد العرض إلى الصفحة الأولى
  const filter = (set, reset) => (value) => {
    set(value);
    reset(1);
  };

  return {
    tab,
    setTab,
    query: tab === "operations" ? operations : files,
    total: (tab === "operations" ? operations : files).data?.total ?? 0,

    ALL,
    actionFilter,
    setActionFilter: filter(setActionFilter, setPage),
    userFilter,
    setUserFilter: filter(setUserFilter, setPage),
    users: operations.data?.users ?? [],
    rows: operations.data?.items ?? [],
    pager: serverPager(operations.data, setPage),

    patientSearch,
    setPatientSearch: filter(setPatientSearch, setFilePage),
    fileRows: files.data?.items ?? [],
    filePager: serverPager(files.data, setFilePage),
  };
}
