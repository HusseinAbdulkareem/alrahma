import { useState } from "react";
import { toast } from "sonner";
import i18n from "@/i18n";
import {
  TODAY,
  ageOfPatient,
  doctorById,
  initialTickets,
  patientById,
  tests,
  visits as seedVisits,
} from "@/data";

// الطبيب الحالي (لحد ما يرتبط الدخول بالباك إند)
export const CURRENT_DOCTOR_ID = 1;

const order = { inConsult: 0, waiting: 1, booked: 2, done: 3 };

export function useDoctorQueue() {
  const [tickets, setTickets] = useState(initialTickets);
  const [visits, setVisits] = useState(seedVisits);
  const [consultId, setConsultId] = useState(null);

  const mine = tickets.filter(
    (t) => t.doctorId === CURRENT_DOCTOR_ID && t.status !== "noShow",
  );
  const hasActive = mine.some((t) => t.status === "inConsult");

  const rows = mine
    .map((t) => {
      const patient = patientById(t.patientId);
      return { ...t, gender: patient.gender, age: ageOfPatient(patient) };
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
    setVisits((prev) => [
      {
        id: Date.now(),
        patientId: target.patientId,
        patient: target.patient,
        doctorId: CURRENT_DOCTOR_ID,
        doctor: doctorById(CURRENT_DOCTOR_ID).name,
        date: TODAY,
        diagnosis: data.diagnosis,
        notes: data.notes,
      },
      ...prev,
    ]);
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
    history: target
      ? visits
          .filter((v) => v.patientId === target.patientId)
          .sort((a, b) => b.date.localeCompare(a.date))
      : [],
    tests,
  };
}
