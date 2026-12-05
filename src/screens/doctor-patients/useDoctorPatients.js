import { useMemo, useState } from "react";
import { useRouter } from "expo-router";
import { ageOf, allPatients } from "@/data";
import { useApp } from "@/lib/store";

// مرضى الطبيب: من تعامل وياهم بكشف أو بموعد اليوم (الملف الطبي للمجمع كله)
export function useDoctorPatients() {
  const router = useRouter();
  const { doctor, visits, tickets, appointments } = useApp();
  const [search, setSearch] = useState("");

  const files = useMemo(() => {
    const mineIds = new Set([
      ...visits.filter((v) => v.doctorId === doctor.id).map((v) => v.patientId),
      ...tickets
        .map((t) => appointments.find((a) => a.id === t.appointmentId))
        .filter((a) => a && a.doctorId === doctor.id)
        .map((a) => a.patientId),
    ]);
    return allPatients
      .filter((p) => mineIds.has(p.id))
      .map((p) => ({
        ...p,
        age: ageOf(p),
        lastVisit: visits.filter((v) => v.patientId === p.id).map((v) => v.date).sort().at(-1) ?? null,
      }))
      .sort((a, b) => (b.lastVisit ?? "").localeCompare(a.lastVisit ?? ""));
  }, [visits, tickets, appointments, doctor]);

  const term = search.trim();
  const rows = files.filter((f) => f.name.includes(term) || f.phone.includes(term));

  return { rows, total: files.length, search, setSearch, open: (p) => router.push(`/patient/${p.id}`) };
}
