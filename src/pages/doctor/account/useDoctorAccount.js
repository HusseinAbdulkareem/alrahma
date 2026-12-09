import { useState } from "react";
import { useApi } from "@/lib/query";
import { periodLabel } from "@/pages/admin/settlements/schema";

export function useDoctorAccount() {
  // الفترة الحالية أولًا، ويحددها الـ API حسب مدة الصرف التي ضبطها المدير
  const [chosen, setPeriod] = useState(null);
  const query = useApi("doctor/account", { period: chosen ?? undefined });

  return {
    query,
    period: chosen ?? query.data?.period ?? "",
    setPeriod,
    periods: (query.data?.periods ?? []).map((p) => ({ value: p.key, label: periodLabel(p) })),
    summary: query.data?.summary,
    visits: query.data?.visits ?? [],
    ended: query.data?.ended ?? false,
    daysLeft: query.data?.daysLeft ?? 0,
    payableFrom: query.data?.payableFrom,
  };
}
