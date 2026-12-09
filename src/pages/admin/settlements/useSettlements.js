import { useState } from "react";
import { useAction, useApi } from "@/lib/query";
import { periodLabel } from "./schema";

export function useSettlements() {
  // الفترة الحالية أولًا (يحددها الـ API حسب مدة الصرف)، والصرف لا يتاح إلا بعد انتهائها
  const [chosen, setPeriod] = useState(null);
  const [payTarget, setPayTarget] = useState(null);
  const query = useApi("settlements", { period: chosen ?? undefined }, { list: true });
  const period = chosen ?? query.data?.period ?? "";
  const periods = (query.data?.periods ?? []).map((p) => ({ value: p.key, label: periodLabel(p) }));
  const { run, pending } = useAction();

  // ── تسجيل صرف المستحق ─────────────────────────
  const markPaid = () => {
    run({ url: "settlements/pay", body: { doctorId: payTarget.doctorId, period: payTarget.period } });
    setPayTarget(null);
  };

  return {
    period,
    setPeriod,
    periods,
    query,
    rows: query.data?.rows ?? [],
    totals: query.data?.totals,
    canPay: query.data?.canPay ?? false,
    payableFrom: query.data?.payableFrom,
    daysLeft: query.data?.daysLeft ?? 0,
    pending,

    payTarget,
    confirmPay: (row) => setPayTarget({ ...row, period: query.data.period }),
    cancelPay: () => setPayTarget(null),
    markPaid,
  };
}
