import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { months } from "./schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
const doctorTerms = [
  { id: 1, name: "د. أحمد الكربلائي", consultationFee: 25000, clinicShare: 5000 },
  { id: 2, name: "د. سارة الحسيني", consultationFee: 20000, clinicShare: 5000 },
  { id: 3, name: "د. علي الموسوي", consultationFee: 30000, clinicShare: 10000 },
];

// عدد الكشوفات لكل طبيب بكل شهر + هل انصرف مستحقه
const initialRecords = [
  { id: 1, month: "2026-12", doctorId: 1, visits: 48, isPaid: false },
  { id: 2, month: "2026-12", doctorId: 2, visits: 35, isPaid: false },
  { id: 3, month: "2026-12", doctorId: 3, visits: 12, isPaid: false },
  { id: 4, month: "2026-11", doctorId: 1, visits: 210, isPaid: true, paidAt: "2026-12-03" },
  { id: 5, month: "2026-11", doctorId: 2, visits: 180, isPaid: true, paidAt: "2026-12-03" },
  { id: 6, month: "2026-11", doctorId: 3, visits: 95, isPaid: false },
  { id: 7, month: "2026-10", doctorId: 1, visits: 190, isPaid: true, paidAt: "2026-11-04" },
  { id: 8, month: "2026-10", doctorId: 2, visits: 165, isPaid: true, paidAt: "2026-11-04" },
  { id: 9, month: "2026-10", doctorId: 3, visits: 110, isPaid: true, paidAt: "2026-11-05" },
];

export function useSettlements() {
  const [month, setMonth] = useState(months[0].value);
  const [records, setRecords] = useState(initialRecords);
  const [payTarget, setPayTarget] = useState(null);

  const rows = records
    .filter((r) => r.month === month)
    .map((r) => {
      const doctor = doctorTerms.find((d) => d.id === r.doctorId);
      const collected = r.visits * doctor.consultationFee;
      const clinicShare = r.visits * doctor.clinicShare;
      return {
        id: r.id,
        doctor: doctor.name,
        visits: r.visits,
        collected,
        clinicShare,
        doctorDue: collected - clinicShare,
        isPaid: r.isPaid,
        paidAt: r.paidAt,
      };
    });

  const sum = (key) => rows.reduce((total, r) => total + r[key], 0);
  const totals = {
    collected: sum("collected"),
    clinicShare: sum("clinicShare"),
    doctorDue: sum("doctorDue"),
    unpaid: rows
      .filter((r) => !r.isPaid)
      .reduce((total, r) => total + r.doctorDue, 0),
  };

  // ── تسجيل صرف المستحق ─────────────────────────
  const confirmPay = (row) => setPayTarget(row);
  const cancelPay = () => setPayTarget(null);
  const markPaid = () => {
    setRecords((prev) =>
      prev.map((r) => (r.id === payTarget.id
          ? { ...r, isPaid: true, paidAt: new Date().toISOString().slice(0, 10) }
          : r)),
    );
    setPayTarget(null);
    toast.success(i18n.t("admin:settlements.toast.paid"));
  };

  return {
    month,
    setMonth,
    months,
    rows,
    totals,

    payTarget,
    confirmPay,
    cancelPay,
    markPaid,
  };
}
