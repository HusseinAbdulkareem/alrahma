import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { serverPager, useApi } from "@/lib/query";
import { formatMonth, today } from "@/lib/utils";

// الشهر الحالي وأحد عشر قبله
export const months = Array.from({ length: 12 }, (_, back) => {
  const [year, month] = today().split("-").map(Number);
  const date = new Date(year, month - 1 - back, 1);
  return {
    value: `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, "0")}`,
    get label() {
      return formatMonth(date.getFullYear(), date.getMonth());
    },
  };
});

export function usePharmacyAccounts() {
  const [filters, setFilters] = useState({ month: months[0].value, search: "", page: 1 });
  const term = useDebounced(filters.search.trim());
  const query = useApi(
    "pharmacy-accounts",
    { month: filters.month, search: term || undefined, page: filters.page, perPage: 10 },
    { list: true },
  );
  const setFilter = (changes) => setFilters((prev) => ({ ...prev, page: 1, ...changes }));

  return {
    query,
    months,
    month: filters.month,
    setMonth: (month) => setFilter({ month }),
    search: filters.search,
    setSearch: (search) => setFilter({ search }),
    stats: query.data?.stats,
    rows: query.data?.items ?? [],
    pager: serverPager(query.data, (page) => setFilter({ page })),
  };
}
