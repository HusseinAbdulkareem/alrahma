import { useState } from "react";
import { toast } from "sonner";
import i18n from "@/i18n";
import { ageFrom } from "@/lib/utils";
import { TODAY } from "@/pages/reception/booking/schema";
import { initialPatients } from "@/pages/reception/patients/usePatients";
import { initialTickets } from "@/pages/reception/queue/useQueue";
import { tests } from "@/pages/lab/requests/useLabRequests";

// الدمي داتا (تنحذف لما يجهز الباك إند): الطبيب الحالي والكشوفات السابقة
export const CURRENT_DOCTOR_ID = 1;

export const initialHistory = {
  "محمد جاسم": [
    { id: 1, date: "2026-10-15", diagnosis: "ارتفاع سكر الدم", notes: "متابعة بعد شهر مع تحليل سكر" },
    { id: 2, date: "2026-07-02", diagnosis: "التهاب معدة", notes: "" },
  ],
  "زينب كاظم": [{ id: 3, date: "2026-09-20", diagnosis: "التهاب لوزتين", notes: "" }],
  "حسين علي": [
    { id: 4, date: "2026-10-15", diagnosis: "ألم أسفل الظهر", notes: "علاج فيزيائي وراحة أسبوعين" },
  ],
};

const order = { inConsult: 0, waiting: 1, booked: 2, done: 3 };

export function useDoctorQueue() {
  const [tickets, setTickets] = useState(initialTickets);
  const [history, setHistory] = useState(initialHistory);
  const [consultId, setConsultId] = useState(null);

  const mine = tickets.filter(
    (t) => t.doctorId === CURRENT_DOCTOR_ID && t.status !== "noShow",
  );
  const hasActive = mine.some((t) => t.status === "inConsult");

  const rows = mine
    .map((t) => {
      const patient = initialPatients.find((p) => p.name === t.patient);
      return {
        ...t,
        gender: patient?.gender,
        age: patient ? ageFrom(patient.birthDate, TODAY) : null,
      };
    })
    .sort((a, b) =>
      order[a.status] !== order[b.status]
        ? order[a.status] - order[b.status]
        : (a.time ?? a.arrivedAt ?? "").localeCompare(b.time ?? b.arrivedAt ?? ""),
    );

  const count = (status) => mine.filter((t) => t.status === status).length;
  const counts = { waiting: count("waiting"), inConsult: count("inConsult"), done: count("done") };

  const update = (id, changes) =>
    setTickets((prev) => prev.map((t) => (t.id === id ? { ...t, ...changes } : t)));

  // يبدأ الكشف (واحد بس بنفس الوقت) ثم يفتح نافذة الكشف
  const startConsult = (ticket) => {
    update(ticket.id, { status: "inConsult" });
    setConsultId(ticket.id);
  };
  const openConsult = (ticket) => setConsultId(ticket.id);
  const closeConsult = () => setConsultId(null);

  const target = rows.find((r) => r.id === consultId) ?? null;

  const finishConsult = (data) => {
    update(target.id, { status: "done" });
    setHistory((prev) => ({
      ...prev,
      [target.patient]: [
        { id: Date.now(), date: TODAY, diagnosis: data.diagnosis, notes: data.notes },
        ...(prev[target.patient] ?? []),
      ],
    }));
    setConsultId(null);
    toast.success(i18n.t("doctor:toast.finished", { patient: target.patient }));
    if (data.items.length) toast.info(i18n.t("doctor:toast.toPharmacy", { count: data.items.length }));
    if (data.testKeys.length) toast.info(i18n.t("doctor:toast.toLab", { count: data.testKeys.length }));
  };

  return {
    rows,
    counts,
    hasActive,
    startConsult,
    openConsult,
    target,
    closeConsult,
    finishConsult,
    history: target ? history[target.patient] ?? [] : [],
    tests,
  };
}
