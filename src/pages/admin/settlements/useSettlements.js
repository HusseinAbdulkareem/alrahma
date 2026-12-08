import { useState } from "react";
import { useAction, useApi } from "@/lib/query";
import { months } from "./schema";

export function useSettlements() {
  // الشهر المنتهي أولًا لأنه الذي يُصرف
  const [month, setMonth] = useState(months[1].value);
  const [payTarget, setPayTarget] = useState(null);
  const query = useApi("settlements", { month }, { list: true });
  const { run, pending } = useAction();

  // ── تسجيل صرف المستحق ─────────────────────────
  const markPaid = () => {
    run({ url: "settlements/pay", body: { doctorId: payTarget.doctorId, month: payTarget.month } });
    setPayTarget(null);
  };

  return {
    month,
    setMonth,
    months,
    query,
    rows: query.data?.rows ?? [],
    totals: query.data?.totals,
    canPay: query.data?.canPay ?? false,
    pending,

    payTarget,
    confirmPay: (row) => setPayTarget({ ...row, month: query.data.month }),
    cancelPay: () => setPayTarget(null),
    markPaid,
  };
}
