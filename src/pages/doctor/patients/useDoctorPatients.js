import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useApi } from "@/lib/query";

export function useDoctorPatients() {
  const [search, setSearch] = useState("");
  const [page, setPage] = useState(1);
  const [selected, setSelected] = useState(null);
  const term = useDebounced(search.trim());

  const query = useApi("doctor/patients", { search: term, page, perPage: 10 }, { list: true });

  return {
    query,
    rows: query.data?.items ?? [],
    pager: serverPager(query.data, setPage),
    total: query.data?.total ?? 0,
    search,
    setSearch: (value) => {
      setSearch(value);
      setPage(1);
    },
    selected,
    openFile: setSelected,
    closeFile: () => setSelected(null),
  };
}
