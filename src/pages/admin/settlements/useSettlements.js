import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { doctorById, settlementRecords } from "@/data";
import { months } from "./schema";

export function useSettlements() {
  const [month, setMonth] = useState(months[0].value);
  const [records, setRecords] = useState(settlementRecords);
  const [payTarget, setPayTarget] = useState(null);

  const rows = records
    .filter((r) => r.month === month)
    .map((r) => {
      const doctor = doctorById(r.doctorId);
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
