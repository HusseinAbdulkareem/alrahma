import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import {
  TODAY,
  policies,
  prescriptions as seedPrescriptions,
  staffNameByRole,
} from "@/data";

// الصيدلية تشوف الوصفة بس: ما أكو تشخيص ولا ملف طبي
const CURRENT_USER = staffNameByRole("pharmacy");
// مدة صلاحية الوصفة بالأيام من صفحة السياسات
const EXPIRY_DAYS = policies.prescriptionValidityDays;

const ALL = "all";
const nowTime = () => new Date().toTimeString().slice(0, 5);

const daysBetween = (fromIso, toDate) =>
  Math.floor((new Date(`${toDate}T23:59:59`) - new Date(fromIso)) / 864e5);

const statusOf = (p) => {
  if (p.dispensedAt) return "dispensed";
  return daysBetween(p.issuedAt, TODAY) > EXPIRY_DAYS ? "expired" : "ready";
};

export function usePrescriptions() {
  const [prescriptions, setPrescriptions] = useState(seedPrescriptions);
  const [search, setSearch] = useState("");
  const [statusFilter, setStatusFilter] = useState(ALL);
  const [target, setTarget] = useState(null);

  const all = prescriptions.map((p) => ({ ...p, status: statusOf(p) }));

  const rows = all
    .filter((p) => p.patient.includes(search.trim()) || String(p.id).includes(search.trim()))
    .filter((p) => statusFilter === ALL || p.status === statusFilter)
    .sort((a, b) => b.issuedAt.localeCompare(a.issuedAt));

  const count = (status) => all.filter((p) => p.status === status).length;
  const stats = {
    ready: count("ready"),
    dispensed: count("dispensed"),
    expired: count("expired"),
  };

  // ── صرف / عرض ─────────────────────────────────
  const openPrescription = (prescription) => setTarget(prescription);
  const closePrescription = () => setTarget(null);

  const dispense = (quantities) => {
    setPrescriptions((prev) =>
      prev.map((p) =>
        p.id === target.id
          ? {
              ...p,
              items: p.items.map((item) => ({
                ...item,
                dispensedQty: quantities[String(item.id)],
              })),
              dispensedAt: `${TODAY}T${nowTime()}`,
              dispensedBy: CURRENT_USER,
            }
          : p,
      ),
    );
    setTarget(null);
    toast.success(i18n.t("pharmacy:prescriptions.toast.dispensed"));
  };

  return {
    ALL,
    search,
    setSearch,
    statusFilter,
    setStatusFilter,
    stats,
    rows,
    target,
    openPrescription,
    closePrescription,
    dispense,
  };
}
