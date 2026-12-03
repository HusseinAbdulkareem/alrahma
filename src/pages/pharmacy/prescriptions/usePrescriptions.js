import i18n from "@/i18n";
import { useState } from "react";
import { toast } from "sonner";
import { initialPolicies } from "@/pages/admin/settings/useSettings";
import { TODAY } from "@/pages/reception/booking/schema";

// الدمي داتا (تنحذف لما يجهز الباك إند)
// الصيدلية تشوف الوصفة بس: ما أكو تشخيص ولا ملف طبي
const CURRENT_USER = "نور الهدى علي";
// مدة صلاحية الوصفة بالأيام من صفحة السياسات
const EXPIRY_DAYS = initialPolicies.prescriptionValidityDays;

export const initialPrescriptions = [
  {
    id: 1042, patient: "فاطمة حسن", gender: "female", age: 11, doctor: "د. سارة الحسيني", issuedAt: "2026-12-01T10:05",
    items: [
      { id: 1, name: "أموكسيسيلين 250mg", dose: "حبة 3 مرات يوميًا", qty: 21, dispensedQty: 21 },
      { id: 2, name: "باراسيتامول شراب", dose: "5 مل عند الحاجة", qty: 1, dispensedQty: 1 },
    ],
    dispensedAt: "2026-12-01T16:20", dispensedBy: CURRENT_USER,
  },
  {
    id: 1043, patient: "محمد جاسم", gender: "male", age: 45, doctor: "د. أحمد الكربلائي", issuedAt: "2026-12-02T09:20",
    items: [
      { id: 1, name: "ميتفورمين 500mg", dose: "حبة مرتين يوميًا", qty: 60 },
      { id: 2, name: "أوميبرازول 20mg", dose: "حبة صباحًا قبل الأكل", qty: 30 },
    ],
  },
  {
    id: 1044, patient: "زينب كاظم", gender: "female", age: 31, doctor: "د. سارة الحسيني", issuedAt: "2026-12-02T09:45",
    items: [
      { id: 1, name: "أموكسيسيلين 500mg", dose: "حبة 3 مرات يوميًا", qty: 21 },
      { id: 2, name: "باراسيتامول 500mg", dose: "حبة عند الحاجة", qty: 20 },
      { id: 3, name: "فيتامين د 50000", dose: "حبة أسبوعيًا", qty: 4 },
    ],
  },
  {
    id: 1045, patient: "علي حسن", gender: "male", age: 8, doctor: "د. علي الموسوي", issuedAt: "2026-12-01T12:30",
    items: [{ id: 1, name: "سيتريزين شراب", dose: "5 مل مرة يوميًا", qty: 1 }],
  },
  {
    id: 1046, patient: "سارة محمود", gender: "female", age: 64, doctor: "د. علي الموسوي", issuedAt: "2026-12-02T08:50",
    items: [
      { id: 1, name: "أملوديبين 5mg", dose: "حبة صباحًا", qty: 30, dispensedQty: 30 },
      { id: 2, name: "أتورفاستاتين 20mg", dose: "حبة مساءً", qty: 30, dispensedQty: 14 },
    ],
    dispensedAt: "2026-12-02T09:40", dispensedBy: CURRENT_USER,
  },
  {
    id: 1031, patient: "حسين علي", gender: "male", age: 38, doctor: "د. أحمد الكربلائي", issuedAt: "2026-10-15T11:00",
    items: [{ id: 1, name: "إيبوبروفين 400mg", dose: "حبة عند الألم", qty: 20 }],
  },
];

const ALL = "all";
const nowTime = () => new Date().toTimeString().slice(0, 5);

const daysBetween = (fromIso, toDate) =>
  Math.floor((new Date(`${toDate}T23:59:59`) - new Date(fromIso)) / 864e5);

const statusOf = (p) => {
  if (p.dispensedAt) return "dispensed";
  return daysBetween(p.issuedAt, TODAY) > EXPIRY_DAYS ? "expired" : "ready";
};

export function usePrescriptions() {
  const [prescriptions, setPrescriptions] = useState(initialPrescriptions);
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
