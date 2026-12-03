import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  TODAY,
  doctorById,
  invoices as allInvoices,
  payments as seedPayments,
  staffNameByRole,
} from "@/data";

const CURRENT_USER = staffNameByRole("accountant");

const ALL = "all";
const nowTime = () => new Date().toTimeString().slice(0, 5);
const sum = (list) => list.reduce((total, n) => total + n, 0);

export function usePayments() {
  const [entries, setEntries] = useState(seedPayments);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [paymentTarget, setPaymentTarget] = useState(null); // { invoice, mode }
  const [receiptId, setReceiptId] = useState(null);

  // صندوق اليوم: فواتير مواعيد اليوم (مقدّمات المواعيد القادمة تبقى بالسجل المالي)
  const invoices = allInvoices
    .filter((inv) => inv.date === TODAY)
    .map((inv) => {
      const total = sum(inv.items.map((i) => i.amount));
      const paid = sum(entries.filter((e) => e.invoiceId === inv.id).map((e) => e.amount));
      const status = paid <= 0 ? "unpaid" : paid < total ? "partial" : "paid";
      return {
        ...inv,
        doctor: doctorById(inv.doctorId),
        total,
        paid,
        remaining: total - paid,
        status,
        // آخر دفعة فعلية للفاتورة المدفوعة، حتى يقدر يعيد طباعة وصلها
        lastReceipt:
          paid > 0
            ? entries
                .filter((e) => e.invoiceId === inv.id && e.kind === "payment")
                .at(-1)
            : undefined,
      };
    });

  const stats = {
    total: sum(invoices.map((i) => i.total)),
    paid: sum(invoices.map((i) => i.paid)),
    remaining: sum(invoices.map((i) => i.remaining)),
  };

  const matches = (patient) => patient.includes(search.trim());

  const invoiceRows = invoices
    .filter((i) => matches(i.patient))
    .filter((i) => statusFilter === ALL || i.status === statusFilter);

  const addEntry = (entry) => {
    const id = Date.now();
    setEntries((prev) => [
      ...prev,
      { id, at: `${TODAY}T${nowTime()}`, by: CURRENT_USER, ...entry },
    ]);
    return id;
  };

  // الوصل: المدفوع والمتبقي محسوبين لحد هذي العملية (مو الحالي)
  const receipt = (() => {
    const index = entries.findIndex((e) => e.id === receiptId);
    if (index < 0) return null;
    const entry = entries[index];
    const invoice = invoices.find((i) => i.id === entry.invoiceId);
    const paid = sum(
      entries
        .slice(0, index + 1)
        .filter((e) => e.invoiceId === invoice.id)
        .map((e) => e.amount),
    );
    return {
      number: String(index + 1).padStart(5, "0"),
      at: entry.at,
      kind: entry.kind,
      amount: Math.abs(entry.amount),
      by: entry.by,
      note: entry.note,
      patient: invoice.patient,
      doctor: invoice.doctor.name,
      items: invoice.items,
      total: invoice.total,
      paid,
      remaining: invoice.total - paid,
      // كل الدفعات والاسترجاعات لحد هذا الوصل (بتاريخها)، حتى يبين شوكت دفع الجزئي وشوكت دفع الباقي
      payments: entries
        .slice(0, index + 1)
        .filter((e) => e.invoiceId === invoice.id)
        .map((e) => ({ id: e.id, at: e.at, amount: e.amount, kind: e.kind })),
    };
  })();
  const openReceipt = (entry) => setReceiptId(entry.id);
  const closeReceipt = () => setReceiptId(null);

  // ── استلام دفعة / استرجاع ─────────────────────
  const openReceive = (invoice) => setPaymentTarget({ invoice, mode: "receive" });
  const openRefund = (invoice) => setPaymentTarget({ invoice, mode: "refund" });
  const closePayment = () => setPaymentTarget(null);

  const savePayment = ({ amount, note }) => {
    const { invoice, mode } = paymentTarget;
    if (mode === "receive") {
      setReceiptId(addEntry({ invoiceId: invoice.id, kind: "payment", amount, note }));
      toast.success(i18n.t("accountant:payments.toast.payment"));
    } else {
      addEntry({ invoiceId: invoice.id, kind: "refund", amount: -amount, note });
      toast.success(i18n.t("accountant:payments.toast.refund"));
    }
    setPaymentTarget(null);
  };

  return {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    invoiceRows,

    paymentTarget,
    openReceive,
    openRefund,
    closePayment,
    savePayment,

    receipt,
    openReceipt,
    closeReceipt,
  };
}
