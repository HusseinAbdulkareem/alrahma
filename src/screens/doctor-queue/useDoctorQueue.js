import { useMemo } from "react";
import { useRouter } from "expo-router";
import { ageOf } from "@/data";
import { useApp } from "@/lib/store";

const ORDER = { inConsult: 0, waiting: 1, booked: 2, done: 3 };

// طابور الطبيب اليوم: من تذاكر المجمع ومواعيدها (الغائب ما يظهر)
export function useDoctorQueue() {
  const router = useRouter();
  const { doctor, tickets, appointments, patientById, startConsult } = useApp();

  const rows = useMemo(
    () =>
      tickets
        .map((ticket) => ({ ticket, appt: appointments.find((a) => a.id === ticket.appointmentId) }))
        .filter(({ ticket, appt }) => appt && appt.doctorId === doctor.id && ticket.status !== "noShow")
        .map(({ ticket, appt }) => {
          const patient = patientById(appt.patientId);
          return {
            id: ticket.id,
            status: ticket.status,
            time: appt.time,
            arrivedAt: ticket.arrivedAt,
            visitType: appt.visitType,
            patient,
            age: ageOf(patient),
          };
        })
        .sort(
          (a, b) =>
            ORDER[a.status] - ORDER[b.status] || (a.arrivedAt ?? a.time).localeCompare(b.arrivedAt ?? b.time),
        ),
    [tickets, appointments, doctor, patientById],
  );

  const count = (status) => rows.filter((r) => r.status === status).length;
  const hasActive = rows.some((r) => r.status === "inConsult");

  // يبدأ الكشف (واحد بس بنفس الوقت) ويفتح شاشة الكشف
  const start = (row) => {
    if (row.status === "waiting") startConsult(row.id);
    router.push(`/consult/${row.id}`);
  };

  return {
    doctor,
    rows,
    hasActive,
    counts: { waiting: count("waiting"), inConsult: count("inConsult"), done: count("done") },
    start,
    openFile: (row) => router.push(`/patient/${row.patient.id}`),
  };
}
