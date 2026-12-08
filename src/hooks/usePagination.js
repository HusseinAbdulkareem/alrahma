import { useState } from "react";

// تقسيم قائمة طويلة إلى صفحات. يعود إلى الصفحة الأولى عند تغيّر عدد النتائج (بحث أو تصفية)
export function usePagination(items, pageSize = 10) {
  const [state, setState] = useState({ page: 1, size: items.length });

  const pages = Math.max(1, Math.ceil(items.length / pageSize));
  const current = state.size === items.length ? Math.min(state.page, pages) : 1;

  const setPage = (page) =>
    setState({ page: Math.min(Math.max(page, 1), pages), size: items.length });

  const offset = (current - 1) * pageSize;
  return {
    items: items.slice(offset, offset + pageSize),
    page: current,
    pages,
    total: items.length,
    offset,
    from: items.length === 0 ? 0 : offset + 1,
    to: Math.min(offset + pageSize, items.length),
    setPage,
  };
}
