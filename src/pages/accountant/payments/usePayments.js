import { useState } from "react";
import { toast } from "sonner";
import { doctorOptions } from "@/pages/admin/schedules/useSchedules";
import { TODAY } from "@/pages/reception/booking/schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const CURRENT_USER = "المحاسب";

const baseInvoices = [
  { id: 1, patient: "زينب كاظم", phone: "07802223344", doctorId: 3, items: [{ label: "كشفية", amount: 30000 }, { label: "تحليل سكر", amount: 8000 }] },
  { id: 2, patient: "علي حسن", phone: "07714445566", doctorId: 3, items: [{ label: "كشفية", amount: 30000 }] },
  { id: 3, patient: "فاطمة حسن", phone: "07714445566", doctorId: 1, items: [{ label: "كشفية", amount: 25000 }, { label: "إجراء صغير", amount: 15000 }] },
  { id: 4, patient: "حسين علي", phone: "07701112233", doctorId: 1, items: [{ label: "كشفية", amount: 25000 }] },
  { id: 5, patient: "محمد جاسم", phone: "07903334455", doctorId: 2, items: [{ label: "كشفية", amount: 20000 }] },
  { id: 6, patient: "سارة محمود", phone: "07705556677", doctorId: 2, items: [{ label: "كشفية", amount: 20000 }] },
  { id: 7, patient: "كرار حيدر", phone: "07808889900", doctorId: 3, items: [{ label: "كشفية", amount: 30000 }] },
];

// السجل المالي: المبلغ بإشارته (+ دفعة، - استرجاع أو عكس)
const initialEntries = [
  { id: 1, invoiceId: 2, kind: "payment", amount: 5000, at: "2026-12-01T18:20", by: "الموقع الإلكتروني", note: "مقدّم الحجز" },
  { id: 2, invoiceId: 4, kind: "payment", amount: 5000, at: "2026-12-01T21:05", by: "الموقع الإلكتروني", note: "مقدّم الحجز" },
  { id: 3, invoiceId: 6, kind: "payment", amount: 20000, at: "2026-12-02T08:15", by: CURRENT_USER, note: "" },
  { id: 4, invoiceId: 5, kind: "payment", amount: 20000, at: "2026-12-02T08:30", by: CURRENT_USER, note: "" },
  { id: 5, invoiceId: 3, kind: "payment", amount: 40000, at: "2026-12-02T08:40", by: CURRENT_USER, note: "" },
  { id: 6, invoiceId: 6, kind: "refund", amount: -20000, at: "2026-12-02T08:50", by: CURRENT_USER, note: "إلغاء الموعد" },
];

const ALL = "all";
const nowTime = () => new Date().toTimeString().slice(0, 5);
const sum = (list) => list.reduce((total, n) => total + n, 0);

export function usePayments() {
  const [entries, setEntries] = useState(initialEntries);
  const [tab, setTab] = useState("invoices");
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [paymentTarget, setPaymentTarget] = useState(null); // { invoice, mode }
  const [reverseTarget, setReverseTarget] = useState(null);
  const [receiptId, setReceiptId] = useState(null);

  const invoices = baseInvoices.map((inv) => {
    const total = sum(inv.items.map((i) => i.amount));
    const paid = sum(entries.filter((e) => e.invoiceId === inv.id).map((e) => e.amount));
    const status = paid <= 0 ? "unpaid" : paid < total ? "partial" : "paid";
    return {
      ...inv,
      doctor: doctorOptions.find((d) => d.id === inv.doctorId),
      total,
      paid,
      remaining: total - paid,
      status,
      // آخر دفعة فعلية (مو معكوسة) للفاتورة المدفوعة، حتى يقدر يعيد طباعة وصلها
      lastReceipt:
        paid > 0
          ? entries
              .filter((e) => e.invoiceId === inv.id && e.kind === "payment" && !e.reversed)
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

  const ledgerRows = entries
    .map((e) => ({ ...e, patient: invoices.find((i) => i.id === e.invoiceId).patient }))
    .filter((e) => matches(e.patient))
    .sort((a, b) => b.at.localeCompare(a.at));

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
        .filter((e) => e.invoiceId === invoice.id && e.kind !== "reversal" && !e.reversed)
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
      toast.success("تم تسجيل الدفعة");
    } else {
      addEntry({ invoiceId: invoice.id, kind: "refund", amount: -amount, note });
      toast.success("تم تسجيل الاسترجاع");
    }
    setPaymentTarget(null);
  };

  // ── عكس عملية (الدفعة المسجلة ما تنمسح) ────────
  const openReverse = (entry) => setReverseTarget(entry);
  const closeReverse = () => setReverseTarget(null);

  const reverseInfo = reverseTarget
    ? (() => {
        const invoice = invoices.find((i) => i.id === reverseTarget.invoiceId);
        return {
          total: invoice.total,
          resultingPaid: invoice.paid - reverseTarget.amount,
        };
      })()
    : null;

  const saveReverse = ({ note }) => {
    setEntries((prev) =>
      prev.map((e) => (e.id === reverseTarget.id ? { ...e, reversed: true } : e)),
    );
    addEntry({
      invoiceId: reverseTarget.invoiceId,
      kind: "reversal",
      amount: -reverseTarget.amount,
      reversesId: reverseTarget.id,
      note,
    });
    setReverseTarget(null);
    toast.success("تم تسجيل العملية العكسية");
  };

  return {
    ALL,
    tab,
    setTab,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    invoiceRows,
    ledgerRows,

    paymentTarget,
    openReceive,
    openRefund,
    closePayment,
    savePayment,

    reverseTarget,
    reverseInfo,
    openReverse,
    closeReverse,
    saveReverse,

    receipt,
    openReceipt,
    closeReceipt,
  };
}
