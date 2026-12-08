import { useState } from "react";
import { useDebounced } from "@/hooks/useDebounced";
import { useInvoicePayment } from "@/hooks/useInvoicePayment";
import { useAction, useApi } from "@/lib/query";
import { today } from "@/lib/utils";

const ALL = "all";

export function usePayments() {
  const [date, setDate] = useState(today);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [discountTarget, setDiscountTarget] = useState(null);
  const [removeTarget, setRemoveTarget] = useState(null); // { invoice, line }
  const payment = useInvoicePayment();
  const { run, pending } = useAction();
  const term = useDebounced(search.trim());

  const query = useApi(
    "accountant/invoices",
    { date, search: term || undefined, status: statusFilter === ALL ? undefined : statusFilter },
    { list: true, refetchInterval: 30000 },
  );
  // مواعيد ملغاة في أي يوم وما زال لأصحابها مبلغ عند المجمع
  const refundsDue = useApi("accountant/refunds-due").data ?? [];

  const saveDiscount = ({ amount, reason }) =>
    run({
      method: "put",
      url: `accountant/invoices/${discountTarget.id}/discount`,
      body: { amount, reason: reason || undefined },
      done: () => setDiscountTarget(null),
    });

  const removeLine = () => {
    run({
      method: "delete",
      url: `accountant/invoices/${removeTarget.invoice.id}/services/${removeTarget.line.id}`,
    });
    setRemoveTarget(null);
  };

  return {
    ALL,
    query,
    date,
    setDate,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats: query.data?.stats,
    invoiceRows: query.data?.items ?? [],
    refundsDue,
    payment,
    pending,

    discountTarget,
    openDiscount: setDiscountTarget,
    closeDiscount: () => setDiscountTarget(null),
    saveDiscount,

    removeTarget,
    confirmRemove: (invoice, line) => setRemoveTarget({ invoice, line }),
    cancelRemove: () => setRemoveTarget(null),
    removeLine,
  };
}
