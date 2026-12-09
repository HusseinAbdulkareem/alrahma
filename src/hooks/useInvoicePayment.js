import { useState } from "react";
import { toast } from "sonner";
import { errorMessage } from "@/lib/axios";
import { get, useAction } from "@/lib/query";

export function useInvoicePayment() {
  const [target, setTarget] = useState(null);
  const [receipt, setReceipt] = useState(null);
  const { run, pending } = useAction();

  const save = ({ amount, note }) =>
    run({
      url: `accountant/invoices/${target.invoice.id}/${target.mode === "receive" ? "payments" : "refunds"}`,
      body: { amount, note: note || undefined },
      done: (data) => {
        setTarget(null);
        setReceipt(data);
      },
    });

  return {
    target,
    pending,
    save,
    openReceive: (invoice) => setTarget({ invoice, mode: "receive" }),
    openRefund: (invoice) => setTarget({ invoice, mode: "refund" }),
    close: () => setTarget(null),

    receipt,
    openReceipt: (paymentId) =>
      get(`accountant/payments/${paymentId}/receipt`)
        .then(setReceipt)
        .catch((error) => toast.error(errorMessage(error))),
    closeReceipt: () => setReceipt(null),
  };
}
